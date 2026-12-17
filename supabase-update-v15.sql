-- ═══ Économat Pro · mise à jour v15 ═══════════════════════════════════
-- 1. Livres (« bk ») et documents partagés (« shd ») synchronisés un par un
-- 2. Corbeille côté serveur : partages et documents effacés gardés 60 jours
-- 3. Fichiers dans le stockage Supabase (dossier « att »), la table
--    attachments ne garde que la fiche

-- 1 ─ nouveaux types d'éléments
alter table public.user_docs drop constraint if exists user_docs_kind_check;
alter table public.user_docs add constraint user_docs_kind_check
  check (kind = any (array['ing','rec','sup','ord','cfg','bk','shd']));

-- 2 ─ corbeille (lisible seulement par l'administrateur, via le tableau de bord)
create table if not exists public.shared_trash (
  id text, owner uuid, owner_name text, data jsonb, deleted_at timestamptz not null default now()
);
create table if not exists public.attachments_trash (
  id text, owner uuid, name text, mime text, size integer, data text, path text, deleted_at timestamptz not null default now()
);
alter table public.shared_trash enable row level security;
alter table public.attachments_trash enable row level security;

create or replace function public.trash_shared() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.deleted and not coalesce(old.deleted,false) and old.data is not null then
    insert into public.shared_trash(id, owner, owner_name, data) values (old.id, old.owner, old.owner_name, old.data);
  end if;
  delete from public.shared_trash where deleted_at < now() - interval '60 days';
  return new;
end $$;
drop trigger if exists shared_recipes_trash on public.shared_recipes;
create trigger shared_recipes_trash before update on public.shared_recipes for each row execute function public.trash_shared();

alter table public.attachments add column if not exists path text;
alter table public.attachments alter column data drop not null;

create or replace function public.trash_attachment() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.attachments_trash(id, owner, name, mime, size, data, path) values (old.id, old.owner, old.name, old.mime, old.size, old.data, old.path);
  delete from public.attachments_trash where deleted_at < now() - interval '60 days';
  return old;
end $$;
drop trigger if exists attachments_trash on public.attachments;
create trigger attachments_trash before delete on public.attachments for each row execute function public.trash_attachment();

-- 3 ─ stockage des fichiers : un sous-dossier par compte (<uid>/<id du document>)
insert into storage.buckets (id, name, public, file_size_limit)
values ('att', 'att', false, 26214400)
on conflict (id) do nothing;

drop policy if exists att_obj_insert on storage.objects;
drop policy if exists att_obj_update on storage.objects;
drop policy if exists att_obj_select on storage.objects;
-- écrire : seulement dans son propre dossier, compte validé
create policy att_obj_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'att' and (storage.foldername(name))[1] = auth.uid()::text and public.is_active());
create policy att_obj_update on storage.objects for update to authenticated
  using (bucket_id = 'att' and (storage.foldername(name))[1] = auth.uid()::text and public.is_active())
  with check (bucket_id = 'att' and (storage.foldername(name))[1] = auth.uid()::text and public.is_active());
-- lire : ses propres fichiers, ou un fichier joint à un partage visible (mêmes règles qu'avant)
create policy att_obj_select on storage.objects for select to authenticated
  using (bucket_id = 'att' and public.is_active()
         and ((storage.foldername(name))[1] = auth.uid()::text or public.attachment_is_shared(storage.filename(name))));
-- pas de suppression par les appareils : les fichiers effacés restent récupérables
