-- ═══ Économat Pro · mise à jour v16 : monter un livre à plusieurs ══════
-- Un livre partagé est rangé dans shared_books. Le propriétaire choisit les
-- participants (editors). Seuls le propriétaire et les participants le voient
-- et le modifient, tout passe par des fonctions qui vérifient ces droits.
create table if not exists public.shared_books (
  id text primary key,
  owner uuid not null references auth.users(id) on delete cascade,
  owner_name text,
  editors uuid[] not null default '{}',
  data jsonb not null,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid
);
alter table public.shared_books enable row level security;
-- aucune règle d'accès direct : uniquement les fonctions ci-dessous

create or replace function public.book_can(p_id text) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.shared_books b where b.id = p_id and not b.deleted
                 and (b.owner = auth.uid() or auth.uid() = any(b.editors))) and public.is_active()
$$;

-- mes livres partagés (propriétaire ou participant), avec les noms
create or replace function public.books_mine() returns json language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object(
    'id', b.id, 'owner', b.owner, 'owner_name', b.owner_name, 'editors', b.editors, 'data', b.data,
    'deleted', b.deleted, 'updated_at', b.updated_at, 'updated_by', b.updated_by,
    'names', (select coalesce(json_object_agg(p.id, coalesce(nullif(p.display_name,''), split_part(coalesce(p.email,u.email),'@',1))), '{}'::json)
              from public.profiles p join auth.users u on u.id = p.id where p.id = b.owner or p.id = any(b.editors))
  ) order by b.updated_at desc), '[]'::json)
  from public.shared_books b
  where public.is_active() and (b.owner = auth.uid() or auth.uid() = any(b.editors))
$$;

-- le propriétaire partage (ou met à jour la liste des participants)
create or replace function public.book_share(p_id text, p_data jsonb, p_editors uuid[]) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare v_owner uuid; v_at timestamptz; v_name text;
begin
  if not public.is_active() then raise exception 'Compte non validé'; end if;
  select owner into v_owner from public.shared_books where id = p_id;
  if v_owner is not null and v_owner <> auth.uid() then raise exception 'Seul le propriétaire du livre peut choisir les participants'; end if;
  select coalesce(nullif(display_name,''), split_part(email,'@',1), 'Quelqu''un') into v_name from public.profiles where id = auth.uid();
  insert into public.shared_books(id, owner, owner_name, editors, data, deleted, updated_at, updated_by)
  values (p_id, auth.uid(), v_name, coalesce(array_remove(p_editors, auth.uid()), '{}'), p_data, false, now(), auth.uid())
  on conflict (id) do update set editors = coalesce(array_remove(p_editors, auth.uid()), '{}'), data = p_data, deleted = false,
    owner_name = v_name, updated_at = now(), updated_by = auth.uid()
  returning updated_at into v_at;
  return v_at;
end $$;

-- un participant (ou le propriétaire) enregistre le livre
-- p_base : version sur laquelle il a travaillé ; si le livre a changé entre-temps, rien n'est écrit
-- et la fonction renvoie null (l'appli fusionne puis réessaie)
create or replace function public.book_save(p_id text, p_data jsonb, p_base timestamptz) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare v_at timestamptz;
begin
  if not public.book_can(p_id) then raise exception 'Tu ne participes pas à ce livre'; end if;
  update public.shared_books set data = p_data, updated_at = now(), updated_by = auth.uid()
   where id = p_id and (p_base is null or date_trunc('milliseconds', updated_at) <= date_trunc('milliseconds', p_base))
  returning updated_at into v_at;
  return v_at;
end $$;

-- quitter un livre (participant)
create or replace function public.book_leave(p_id text) returns void language sql security definer set search_path = public as $$
  update public.shared_books set editors = array_remove(editors, auth.uid()), updated_at = now() where id = p_id and auth.uid() = any(editors)
$$;

-- arrêter le partage (propriétaire) : les participants le perdent
create or replace function public.book_stop(p_id text) returns void language sql security definer set search_path = public as $$
  update public.shared_books set deleted = true, editors = '{}', updated_at = now() where id = p_id and owner = auth.uid()
$$;

revoke execute on function public.books_mine(), public.book_share(text, jsonb, uuid[]), public.book_save(text, jsonb, timestamptz),
  public.book_leave(text), public.book_stop(text), public.book_can(text) from anon, public;
grant execute on function public.books_mine(), public.book_share(text, jsonb, uuid[]), public.book_save(text, jsonb, timestamptz),
  public.book_leave(text), public.book_stop(text), public.book_can(text) to authenticated;
