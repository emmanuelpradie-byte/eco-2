-- ═══ Économat Pro · mise à jour v22 ═══════════════════════════════════
-- « Qui voit ce dossier ? » : l'auteur d'un dossier partagé (ou un admin)
-- choisit les membres qui le voient. Pas de ligne = tous les membres.
-- Le catalogue commun suit la même règle (auteur « zéro », dossier vide).
create table if not exists public.share_viewers(
  owner uuid not null,
  folder text not null,
  users uuid[] not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (owner, folder)
);
alter table public.share_viewers enable row level security;   -- aucune règle : lecture et écriture par les fonctions seulement
revoke all on public.share_viewers from anon, authenticated;

create or replace function public.share_in_audience(p_owner uuid, p_folder text)
returns boolean language sql stable security definer set search_path = public as $fn$
  select not exists (select 1 from public.share_viewers v
    where v.owner = p_owner and v.folder = coalesce(p_folder,'') and not (auth.uid() = any(v.users)))
$fn$;

create or replace function public.share_visible(p_owner uuid, p_folder text)
returns boolean language sql stable security definer set search_path = public as $fn$
  select p_owner = auth.uid()
      or public.is_admin()
      or (public.share_in_audience(p_owner, p_folder)
          and (not exists (select 1 from public.share_locks l where l.owner = p_owner and l.folder = coalesce(p_folder,''))
            or exists (select 1 from public.share_unlocks u where u.user_id = auth.uid() and u.owner = p_owner and u.folder = coalesce(p_folder,''))))
$fn$;

-- un dossier à mot de passe réservé à d'autres n'est même pas annoncé
create or replace function public.locked_shares()
returns json language sql stable security definer set search_path = public as $fn$
  select coalesce(json_agg(json_build_object(
      'owner', l.owner,
      'owner_name', coalesce((select s.owner_name from public.shared_recipes s where s.owner = l.owner and not s.deleted order by s.updated_at desc limit 1),
                             (select p.display_name from public.profiles p where p.id = l.owner)),
      'folder', l.folder,
      'n', (select count(*) from public.shared_recipes s where s.owner = l.owner and not s.deleted and coalesce(s.data->>'folder','') = l.folder),
      'unlocked', public.share_visible(l.owner, l.folder))), '[]'::json)
  from public.share_locks l
  where public.is_active() and l.owner <> auth.uid()
    and (public.is_admin() or public.share_in_audience(l.owner, l.folder))
    and exists (select 1 from public.profiles p where p.id = l.owner and p.status = 'active')
$fn$;

create or replace function public.set_share_viewers(p_owner uuid, p_folder text, p_users uuid[])
returns void language plpgsql security definer set search_path = public as $fn$
declare z constant uuid := '00000000-0000-0000-0000-000000000000';
begin
  if not public.is_active() or p_owner is null or (p_owner <> auth.uid() and not public.is_admin()) then
    raise exception 'Action non autorisée' using errcode = '42501';
  end if;
  if p_owner <> z and coalesce(btrim(p_folder),'') = '' then raise exception 'Choisis un dossier'; end if;
  if p_users is null then
    delete from public.share_viewers where owner = p_owner and folder = coalesce(p_folder,'');
  else
    insert into public.share_viewers(owner, folder, users)
    values (p_owner, coalesce(p_folder,''), array(select p.id from public.profiles p where p.id = any(p_users) and p.id <> p_owner and p.status <> 'deleted'))
    on conflict (owner, folder) do update set users = excluded.users, updated_at = now();
  end if;
end $fn$;

-- mes dossiers réservés (tous pour un admin) + empreinte de ce que je peux voir :
-- quand elle change, l'appli relit les partages
create or replace function public.my_share_viewers()
returns json language sql stable security definer set search_path = public as $fn$
  select json_build_object(
    'list', case when public.is_active() then coalesce((select json_agg(json_build_object('owner', v.owner, 'folder', v.folder,
        'users', (select coalesce(json_agg(p.id),'[]'::json) from public.profiles p where p.id = any(v.users) and p.status = 'active')))
      from public.share_viewers v where v.owner = auth.uid() or public.is_admin()), '[]'::json) else '[]'::json end,
    'sig', (select md5(coalesce(string_agg(v.owner::text || '|' || v.folder || '|' || (auth.uid() = any(v.users))::text, '~' order by v.owner, v.folder), '')) from public.share_viewers v))
$fn$;

-- renommer un dossier : mot de passe, membres choisis et contenu changent ensemble,
-- sans instant où le nouveau nom serait visible par tous
create or replace function public.rename_share_lock(p_old text, p_new text)
returns void language plpgsql security definer set search_path = public as $fn$
begin
  if not public.is_active() then raise exception 'Action non autorisée' using errcode = '42501'; end if;
  if coalesce(btrim(p_new),'') = '' or p_old = p_new then return; end if;
  update public.share_locks set folder = p_new where owner = auth.uid() and folder = p_old
    and not exists (select 1 from public.share_locks where owner = auth.uid() and folder = p_new);
  update public.share_unlocks set folder = p_new where owner = auth.uid() and folder = p_old
    and not exists (select 1 from public.share_unlocks u2 where u2.owner = auth.uid() and u2.folder = p_new and u2.user_id = share_unlocks.user_id);
  insert into public.share_viewers(owner, folder, users) select owner, p_new, users from public.share_viewers where owner = auth.uid() and folder = p_old
    on conflict (owner, folder) do nothing;
  update public.shared_recipes set data = jsonb_set(data, '{folder}', to_jsonb(p_new))
    where owner = auth.uid() and not deleted and not coalesce(base,false) and data->>'folder' = p_old;
  -- le réglage de l'ancien nom reste s'il protège encore quelque chose
  delete from public.share_viewers where owner = auth.uid() and folder = p_old
    and not exists (select 1 from public.shared_recipes where owner = auth.uid() and not deleted and data->>'folder' = p_old);
end $fn$;

-- pas d'annonce dans le salon général pour un dossier réservé
create or replace function public.share_announce_ok(p_owner uuid, p_folder text)
returns boolean language sql stable security definer set search_path = public as $fn$
  select not exists (select 1 from public.share_viewers v where v.owner = p_owner and v.folder = coalesce(p_folder,''))
$fn$;
do $do$
declare d text := pg_get_functiondef('public.share_announce()'::regprocedure); a text := 'perform pg_advisory_xact_lock(hashtext(''share_announce''));';
begin
  if position('share_announce_ok' in d) = 0 then
    if position(a in d) = 0 then raise exception 'share_announce : repère introuvable'; end if;
    execute replace(d, a, 'if not public.share_announce_ok(new.owner, new.data->>''folder'') then return new; end if;' || chr(10) || '  ' || a);
  end if;
end $do$;

drop policy if exists ref_read on public.ref_ingredients;
create policy ref_read on public.ref_ingredients for select to authenticated
  using (public.is_active() and (public.is_admin() or public.share_in_audience('00000000-0000-0000-0000-000000000000', '')));

revoke all on function public.set_share_viewers(uuid,text,uuid[]), public.my_share_viewers(), public.share_in_audience(uuid,text), public.share_announce_ok(uuid,text) from public, anon;
grant execute on function public.set_share_viewers(uuid,text,uuid[]), public.my_share_viewers(), public.share_in_audience(uuid,text) to authenticated;
