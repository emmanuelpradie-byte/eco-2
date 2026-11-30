-- Économat Pro · mise à jour v14 : MESSAGERIE — fichiers joints et groupes privés
-- Relançable sans risque. Tout passe par des fonctions qui vérifient les droits
-- côté serveur : les tables elles-mêmes ne sont lisibles par personne.

-- ══════════ Groupes ══════════
create table if not exists public.chat_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  descr text not null default '',
  members_invite boolean not null default false,   -- les membres peuvent-ils ajouter des personnes ?
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.chat_group_members (
  group_id uuid not null references public.chat_groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('admin','member')),
  added_by uuid,
  added_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index if not exists chat_group_members_user_idx on public.chat_group_members (user_id);

-- ══════════ Fichiers des conversations ══════════
create table if not exists public.chat_files (
  id text primary key,
  channel text not null,
  owner uuid not null references auth.users(id) on delete cascade,
  name text not null,
  mime text not null default 'application/octet-stream',
  size integer not null,
  data text not null,
  created_at timestamptz not null default now()
);
create index if not exists chat_files_channel_idx on public.chat_files (channel);
create index if not exists chat_files_owner_idx on public.chat_files (owner, created_at);

-- Aucun accès direct : seulement par les fonctions ci-dessous
alter table public.chat_groups enable row level security;
alter table public.chat_group_members enable row level security;
alter table public.chat_files enable row level security;
revoke all on public.chat_groups, public.chat_group_members, public.chat_files from anon, authenticated;

-- ══════════ Droit d'accès à une conversation ══════════
create or replace function public.chat_is_member(p_group uuid, p_user uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public as $fn$
  select exists (select 1 from public.chat_group_members m where m.group_id = p_group and m.user_id = p_user)
$fn$;
create or replace function public.chat_is_gadmin(p_group uuid)
returns boolean language sql stable security definer set search_path = public as $fn$
  select exists (select 1 from public.chat_group_members m where m.group_id = p_group and m.user_id = auth.uid() and m.role = 'admin')
$fn$;

create or replace function public.chat_can(p_channel text)
returns boolean
language plpgsql stable security definer set search_path = public
as $fn$
declare
  a text; b text; other text;
begin
  if not public.is_active() then return false; end if;
  if p_channel = 'general' then return true; end if;
  if p_channel ~ '^grp:[0-9a-f-]{36}$' then
    return public.chat_is_member(substr(p_channel, 5)::uuid);
  end if;
  if p_channel !~ '^dm:[0-9a-f-]{36}:[0-9a-f-]{36}$' then return false; end if;
  a := split_part(p_channel, ':', 2);
  b := split_part(p_channel, ':', 3);
  if a >= b then return false; end if;
  if auth.uid()::text = a then other := b;
  elsif auth.uid()::text = b then other := a;
  else return false;
  end if;
  return exists (
    select 1 from public.profiles p
    where p.id::text = other and p.status = 'active'
  );
end
$fn$;

-- message système d'un groupe (création, ajout, départ…)
create or replace function public.chat_sys(p_channel text, p_body text)
returns void language plpgsql security definer set search_path = public as $fn$
begin
  insert into public.chat_messages (channel, author, author_name, body, attach)
  values (p_channel, auth.uid(), coalesce((select coalesce(nullif(btrim(display_name), ''), split_part(email, '@', 1)) from public.profiles where id = auth.uid()), ''),
          p_body, jsonb_build_object('t', 'sys'));
end $fn$;
revoke all on function public.chat_sys(text, text) from public, anon, authenticated;

create or replace function public.chat_pname(p_user uuid)
returns text language sql stable security definer set search_path = public as $fn$
  select coalesce(nullif(btrim(display_name), ''), split_part(email, '@', 1), 'Sans nom') from public.profiles where id = p_user
$fn$;
revoke all on function public.chat_pname(uuid) from public, anon, authenticated;

-- ══════════ Envoi : les fichiers cités doivent appartenir à la conversation ══════════
create or replace function public.chat_send(
  p_channel text, p_body text, p_attach jsonb default null
)
returns json
language plpgsql security definer set search_path = public
as $fn$
declare
  v_name text;
  v_row public.chat_messages;
  v_n integer;
  f jsonb;
begin
  if not public.chat_can(p_channel) then
    raise exception 'Conversation inaccessible';
  end if;
  p_body := btrim(coalesce(p_body, ''));
  if p_body = '' and p_attach is null then
    raise exception 'Message vide';
  end if;
  if length(p_body) > 4000 then
    raise exception 'Message trop long (4000 caractères max)';
  end if;
  if p_attach is not null and length(p_attach::text) > 200000 then
    raise exception 'Pièce jointe trop volumineuse';
  end if;
  if p_attach is not null and p_attach->>'t' = 'sys' then
    raise exception 'Message non autorisé';
  end if;
  if p_attach is not null and p_attach ? 'files' then
    if jsonb_typeof(p_attach->'files') <> 'array' or jsonb_array_length(p_attach->'files') > 10 then
      raise exception '10 fichiers au maximum par message';
    end if;
    for f in select * from jsonb_array_elements(p_attach->'files') loop
      if not exists (select 1 from public.chat_files c where c.id = f->>'id' and c.channel = p_channel and c.owner = auth.uid()) then
        raise exception 'Fichier introuvable';
      end if;
    end loop;
  end if;
  select count(*) into v_n from public.chat_messages
  where author = auth.uid()
    and created_at > now() - interval '1 minute';
  if v_n >= 30 then
    raise exception 'Trop de messages, patiente un instant';
  end if;
  select coalesce(nullif(btrim(display_name), ''),
                  split_part(email, '@', 1), '')
  into v_name
  from public.profiles
  where id = auth.uid();
  insert into public.chat_messages (channel, author, author_name, body, attach)
  values (p_channel, auth.uid(), coalesce(v_name, ''), p_body, p_attach)
  returning * into v_row;
  return json_build_object(
    'id', v_row.id,
    'author', v_row.author,
    'name', v_row.author_name,
    'body', v_row.body,
    'attach', v_row.attach,
    'at', v_row.created_at
  );
end
$fn$;

-- ══════════ Fichiers ══════════
-- formats acceptés : documents, images, tableurs, présentations, texte, archives
create or replace function public.chat_file_ok(p_name text)
returns boolean language sql immutable as $fn$
  select lower(coalesce(p_name, '')) ~ '\.(pdf|jpe?g|png|webp|gif|heic|heif|bmp|svg|doc|docx|odt|rtf|txt|md|csv|xls|xlsx|xlsm|ods|ppt|pptx|odp|key|pages|numbers|zip|7z|rar|json|xml)$'
$fn$;

create or replace function public.chat_file_put(
  p_channel text, p_id text, p_name text, p_mime text, p_size integer, p_data text
)
returns json language plpgsql security definer set search_path = public as $fn$
declare v_used bigint;
begin
  if not public.chat_can(p_channel) then raise exception 'Conversation inaccessible'; end if;
  if p_id !~ '^[A-Za-z0-9_-]{8,64}$' then raise exception 'Identifiant de fichier invalide'; end if;
  p_name := btrim(coalesce(p_name, ''));
  if p_name = '' or length(p_name) > 200 then raise exception 'Nom de fichier invalide'; end if;
  if not public.chat_file_ok(p_name) then raise exception 'Format non accepté : %', p_name; end if;
  if p_size is null or p_size <= 0 or p_size > 10485760 then raise exception '« % » est trop gros (10 Mo maximum)', p_name; end if;
  if p_data is null or left(p_data, 5) <> 'data:' or length(p_data) > p_size * 1.4 + 400 then raise exception 'Fichier illisible'; end if;
  select coalesce(sum(size), 0) into v_used from public.chat_files
    where owner = auth.uid() and created_at > now() - interval '1 day';
  if v_used + p_size > 209715200 then raise exception 'Limite d’envoi atteinte (200 Mo par jour)'; end if;
  insert into public.chat_files (id, channel, owner, name, mime, size, data)
  values (p_id, p_channel, auth.uid(), p_name, coalesce(nullif(p_mime, ''), 'application/octet-stream'), p_size, p_data)
  on conflict (id) do nothing;
  if not exists (select 1 from public.chat_files where id = p_id and owner = auth.uid() and channel = p_channel) then
    raise exception 'Fichier refusé';
  end if;
  return json_build_object('id', p_id, 'name', p_name, 'mime', p_mime, 'size', p_size);
end $fn$;

-- lecture : seulement si on a accès à la conversation du fichier, aujourd'hui
create or replace function public.chat_file_get(p_id text)
returns json language plpgsql stable security definer set search_path = public as $fn$
declare r public.chat_files;
begin
  select * into r from public.chat_files where id = p_id;
  if r.id is null or not public.chat_can(r.channel) then raise exception 'Fichier inaccessible'; end if;
  return json_build_object('id', r.id, 'name', r.name, 'mime', r.mime, 'size', r.size, 'data', r.data);
end $fn$;

-- suppression d'un message : ses fichiers partent avec lui
create or replace function public.chat_delete(p_id bigint)
returns void
language plpgsql security definer set search_path = public
as $fn$
declare m public.chat_messages;
begin
  if not public.is_active() then
    raise exception 'Compte non actif';
  end if;
  select * into m from public.chat_messages where id = p_id and (author = auth.uid() or public.is_admin());
  if m.id is null then return; end if;
  if m.attach ? 'files' then
    delete from public.chat_files c
    where c.channel = m.channel and c.owner = m.author
      and c.id in (select x->>'id' from jsonb_array_elements(m.attach->'files') x);
  end if;
  delete from public.chat_messages where id = m.id;
end
$fn$;

-- ══════════ Fils de discussion : général, privés, et MES groupes ══════════
create or replace function public.chat_threads()
returns json
language plpgsql stable security definer set search_path = public
as $fn$
begin
  if not public.is_active() then
    raise exception 'Compte non actif';
  end if;
  return (
    select coalesce(json_agg(t order by t.last_id desc), '[]'::json)
    from (
      select distinct on (m.channel)
             m.channel,
             m.id as last_id,
             m.author as last_author,
             m.author_name as last_name,
             left(m.body, 80) as last_body,
             (m.attach is not null and coalesce(m.attach->>'t','') <> 'sys') as last_attach,
             m.created_at as last_at
      from public.chat_messages m
      where m.channel = 'general'
         or (m.channel like 'dm:%'
             and auth.uid()::text in (split_part(m.channel, ':', 2),
                                      split_part(m.channel, ':', 3)))
         or (m.channel like 'grp:%'
             and exists (select 1 from public.chat_group_members g
                         where g.user_id = auth.uid() and 'grp:' || g.group_id::text = m.channel))
      order by m.channel, m.id desc
    ) t
  );
end
$fn$;

-- ══════════ Groupes : lecture ══════════
create or replace function public.chat_groups_mine()
returns json language plpgsql stable security definer set search_path = public as $fn$
begin
  if not public.is_active() then raise exception 'Compte non actif'; end if;
  return (
    select coalesce(json_agg(x order by lower(x.name)), '[]'::json) from (
      select g.id, g.name, g.descr, g.members_invite, g.created_at,
             me.role as my_role,
             (select json_agg(json_build_object('id', m.user_id, 'name', public.chat_pname(m.user_id), 'role', m.role) order by m.role, public.chat_pname(m.user_id))
                from public.chat_group_members m where m.group_id = g.id) as members
      from public.chat_groups g
      join public.chat_group_members me on me.group_id = g.id and me.user_id = auth.uid()
    ) x
  );
end $fn$;

-- ══════════ Groupes : actions ══════════
create or replace function public.chat_group_create(p_name text, p_members uuid[] default '{}')
returns json language plpgsql security definer set search_path = public as $fn$
declare g uuid; u uuid; n integer;
begin
  if not public.is_active() then raise exception 'Compte non actif'; end if;
  p_name := btrim(coalesce(p_name, ''));
  if p_name = '' or length(p_name) > 80 then raise exception 'Donne un nom au groupe (80 caractères max)'; end if;
  select count(*) into n from public.chat_groups where created_by = auth.uid() and created_at > now() - interval '1 hour';
  if n >= 20 then raise exception 'Trop de groupes créés, patiente un peu'; end if;
  insert into public.chat_groups (name, created_by) values (p_name, auth.uid()) returning id into g;
  insert into public.chat_group_members (group_id, user_id, role, added_by) values (g, auth.uid(), 'admin', auth.uid());
  foreach u in array coalesce(p_members, '{}') loop
    if u <> auth.uid() and exists (select 1 from public.profiles p where p.id = u and p.status = 'active') then
      insert into public.chat_group_members (group_id, user_id, role, added_by) values (g, u, 'member', auth.uid()) on conflict do nothing;
    end if;
  end loop;
  perform public.chat_sys('grp:' || g, public.chat_pname(auth.uid()) || ' a créé le groupe « ' || p_name || ' »');
  return json_build_object('id', g, 'channel', 'grp:' || g);
end $fn$;

create or replace function public.chat_group_update(p_id uuid, p_name text, p_descr text default null, p_invite boolean default null)
returns void language plpgsql security definer set search_path = public as $fn$
declare old text;
begin
  if not public.is_active() or not public.chat_is_gadmin(p_id) then raise exception 'Réservé aux administrateurs du groupe'; end if;
  p_name := btrim(coalesce(p_name, ''));
  if p_name = '' or length(p_name) > 80 then raise exception 'Nom de groupe invalide'; end if;
  select name into old from public.chat_groups where id = p_id;
  update public.chat_groups set name = p_name,
    descr = coalesce(left(btrim(p_descr), 400), descr),
    members_invite = coalesce(p_invite, members_invite),
    updated_at = now() where id = p_id;
  if old is distinct from p_name then
    perform public.chat_sys('grp:' || p_id, public.chat_pname(auth.uid()) || ' a renommé le groupe en « ' || p_name || ' »');
  end if;
end $fn$;

create or replace function public.chat_group_add(p_id uuid, p_users uuid[])
returns integer language plpgsql security definer set search_path = public as $fn$
declare u uuid; n integer := 0; inv boolean;
begin
  if not public.is_active() or not public.chat_is_member(p_id) then raise exception 'Groupe inaccessible'; end if;
  select members_invite into inv from public.chat_groups where id = p_id;
  if not public.chat_is_gadmin(p_id) and not coalesce(inv, false) then raise exception 'Seuls les administrateurs du groupe peuvent ajouter des membres'; end if;
  foreach u in array coalesce(p_users, '{}') loop
    if exists (select 1 from public.profiles p where p.id = u and p.status = 'active')
       and not public.chat_is_member(p_id, u) then
      insert into public.chat_group_members (group_id, user_id, role, added_by) values (p_id, u, 'member', auth.uid());
      perform public.chat_sys('grp:' || p_id, public.chat_pname(auth.uid()) || ' a ajouté ' || public.chat_pname(u));
      n := n + 1;
    end if;
  end loop;
  return n;
end $fn$;

-- retirer un membre (administrateur) ou quitter le groupe (soi-même)
create or replace function public.chat_group_remove(p_id uuid, p_user uuid)
returns void language plpgsql security definer set search_path = public as $fn$
declare left_n integer; adm_n integer;
begin
  if not public.is_active() or not public.chat_is_member(p_id) then raise exception 'Groupe inaccessible'; end if;
  if p_user <> auth.uid() and not public.chat_is_gadmin(p_id) then raise exception 'Réservé aux administrateurs du groupe'; end if;
  if not public.chat_is_member(p_id, p_user) then return; end if;
  if p_user = auth.uid() then
    perform public.chat_sys('grp:' || p_id, public.chat_pname(auth.uid()) || ' a quitté le groupe');
  else
    perform public.chat_sys('grp:' || p_id, public.chat_pname(auth.uid()) || ' a retiré ' || public.chat_pname(p_user));
  end if;
  delete from public.chat_group_members where group_id = p_id and user_id = p_user;
  select count(*), count(*) filter (where role = 'admin') into left_n, adm_n from public.chat_group_members where group_id = p_id;
  if left_n = 0 then
    -- plus personne : le groupe, ses messages et ses fichiers sont effacés
    delete from public.chat_files where channel = 'grp:' || p_id;
    delete from public.chat_messages where channel = 'grp:' || p_id;
    delete from public.chat_groups where id = p_id;
  elsif adm_n = 0 then
    -- toujours au moins un administrateur : le plus ancien membre le devient
    update public.chat_group_members set role = 'admin'
    where group_id = p_id and user_id = (select user_id from public.chat_group_members where group_id = p_id order by added_at, user_id limit 1);
  end if;
end $fn$;

create or replace function public.chat_group_role(p_id uuid, p_user uuid, p_role text)
returns void language plpgsql security definer set search_path = public as $fn$
declare adm_n integer;
begin
  if not public.is_active() or not public.chat_is_gadmin(p_id) then raise exception 'Réservé aux administrateurs du groupe'; end if;
  if p_role not in ('admin', 'member') then raise exception 'Rôle invalide'; end if;
  if not public.chat_is_member(p_id, p_user) then raise exception 'Cette personne n’est pas dans le groupe'; end if;
  if p_role = 'member' then
    select count(*) into adm_n from public.chat_group_members where group_id = p_id and role = 'admin' and user_id <> p_user;
    if adm_n = 0 then raise exception 'Le groupe doit garder au moins un administrateur'; end if;
  end if;
  update public.chat_group_members set role = p_role where group_id = p_id and user_id = p_user;
  perform public.chat_sys('grp:' || p_id, public.chat_pname(p_user) || case when p_role = 'admin' then ' est maintenant administrateur' else ' n’est plus administrateur' end);
end $fn$;

-- ══════════ Droits ══════════
revoke all on function public.chat_is_member(uuid, uuid) from public, anon;
revoke all on function public.chat_is_gadmin(uuid) from public, anon;
revoke all on function public.chat_can(text) from public, anon;
revoke all on function public.chat_send(text, text, jsonb) from public, anon;
revoke all on function public.chat_file_put(text, text, text, text, integer, text) from public, anon;
revoke all on function public.chat_file_get(text) from public, anon;
revoke all on function public.chat_delete(bigint) from public, anon;
revoke all on function public.chat_threads() from public, anon;
revoke all on function public.chat_groups_mine() from public, anon;
revoke all on function public.chat_group_create(text, uuid[]) from public, anon;
revoke all on function public.chat_group_update(uuid, text, text, boolean) from public, anon;
revoke all on function public.chat_group_add(uuid, uuid[]) from public, anon;
revoke all on function public.chat_group_remove(uuid, uuid) from public, anon;
revoke all on function public.chat_group_role(uuid, uuid, text) from public, anon;
revoke all on function public.chat_is_member(uuid, uuid) from authenticated;
revoke all on function public.chat_is_gadmin(uuid) from authenticated;
revoke all on function public.chat_file_ok(text) from public, anon;
grant execute on function public.chat_can(text) to authenticated;
grant execute on function public.chat_send(text, text, jsonb) to authenticated;
grant execute on function public.chat_file_put(text, text, text, text, integer, text) to authenticated;
grant execute on function public.chat_file_get(text) to authenticated;
grant execute on function public.chat_delete(bigint) to authenticated;
grant execute on function public.chat_threads() to authenticated;
grant execute on function public.chat_groups_mine() to authenticated;
grant execute on function public.chat_group_create(text, uuid[]) to authenticated;
grant execute on function public.chat_group_update(uuid, text, text, boolean) to authenticated;
grant execute on function public.chat_group_add(uuid, uuid[]) to authenticated;
grant execute on function public.chat_group_remove(uuid, uuid) to authenticated;
grant execute on function public.chat_group_role(uuid, uuid, text) to authenticated;
