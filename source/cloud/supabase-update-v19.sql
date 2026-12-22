-- ═══ Économat Pro · mise à jour v19 ═══════════════════════════════════
-- Salon général d'information : tout le monde lit, seuls les admins écrivent,
-- et l'appli y annonce ses mises à jour et ses ajouts dans Partage.
--   settings.chat_general = {"write":"admins","news":"<dernière annonce>"}
-- Sans ce réglage, le salon général fonctionne comme avant (ouvert à tous).

-- les messages de l'appli n'ont pas d'auteur
alter table public.chat_messages alter column author drop not null;

create or replace function public.chat_general_ro()
returns boolean language sql stable security definer set search_path = public
as $fn$ select coalesce((select value->>'write' = 'admins' from public.settings where key = 'chat_general'), false) $fn$;

-- message de l'appli dans le salon général (jamais appelable directement)
create or replace function public.chat_app(p_body text, p_attach jsonb)
returns bigint language sql security definer set search_path = public
as $fn$
  insert into public.chat_messages (channel, author, author_name, body, attach)
  values ('general', null, 'Économat Pro', left(p_body, 2000), p_attach || '{"t":"app"}'::jsonb) returning id
$fn$;
revoke all on function public.chat_app(text, jsonb) from public, anon, authenticated;

-- écriture dans le salon général : admins seulement
create or replace function public.chat_general_guard()
returns trigger language plpgsql security definer set search_path = public
as $fn$
begin
  -- sans auteur = message de l'appli (chat_app) ; un compte ne peut pas en fabriquer
  if new.author is null then return new; end if;
  if new.attach->>'t' = 'app' then raise exception 'Message non autorisé'; end if;
  if new.channel = 'general' and auth.uid() is not null and public.chat_general_ro() and not public.is_admin() then
    raise exception 'Seuls les admins peuvent écrire dans le salon général';
  end if;
  return new;
end $fn$;
create or replace function public.chat_general_file_guard()
returns trigger language plpgsql security definer set search_path = public
as $fn$
begin
  if new.channel = 'general' and auth.uid() is not null and public.chat_general_ro() and not public.is_admin() then
    raise exception 'Seuls les admins peuvent écrire dans le salon général';
  end if;
  return new;
end $fn$;
drop trigger if exists chat_general_guard on public.chat_messages;
create trigger chat_general_guard before insert on public.chat_messages for each row execute function public.chat_general_guard();
drop trigger if exists chat_general_file_guard on public.chat_files;
create trigger chat_general_file_guard before insert on public.chat_files for each row execute function public.chat_general_file_guard();

-- annonce d'une mise à jour : envoyée par l'appli d'un admin, une seule fois
create or replace function public.chat_news(p_id text, p_date text, p_items jsonb)
returns boolean language plpgsql security definer set search_path = public
as $fn$
declare last text; b text;
begin
  if not public.is_admin() then return false; end if;
  if p_id !~ '^\d{4}-\d{2}-\d{2}[a-z]?$' or jsonb_typeof(p_items) <> 'array' or length(p_items::text) > 8000 then return false; end if;
  select value->>'news' into last from public.settings where key = 'chat_general' and value->>'write' = 'admins' for update;
  if not found or p_id <= coalesce(last, '') then return false; end if;
  select string_agg(x->>1, ', ') into b from jsonb_array_elements(p_items) x;
  perform public.chat_app('Mise à jour : ' || coalesce(b, ''), jsonb_build_object('k','news','id',p_id,'date',left(p_date,60),'items',p_items));
  update public.settings set value = value || jsonb_build_object('news', p_id) where key = 'chat_general';
  return true;
end $fn$;

-- ajouts d'Économat Pro dans Partage. Plusieurs ajouts à la suite dans le même
-- dossier forment une seule annonce ; un dossier protégé n'est jamais annoncé.
create or replace function public.share_announce()
returns trigger language plpgsql security definer set search_path = public
as $fn$
declare f text; nm text; m public.chat_messages; ids jsonb; names jsonb; rep jsonb := '[]'; n int; b text;
begin
  if not new.base or new.deleted or new.data is null then return new; end if;
  if tg_op = 'UPDATE' and old.base and not old.deleted then return new; end if;
  if not public.chat_general_ro() then return new; end if;
  f := btrim(coalesce(new.data->>'folder', '')); nm := left(coalesce(nullif(btrim(new.data->>'name'), ''), 'Sans nom'), 120);
  if exists (select 1 from public.share_locks l where l.owner = new.owner and l.folder = coalesce(new.data->>'folder', '')) then return new; end if;
  perform pg_advisory_xact_lock(hashtext('share_announce'));
  if exists (select 1 from public.chat_messages c where c.channel = 'general' and c.attach->>'k' = 'share' and c.attach->'ids' ? new.id) then return new; end if;
  select * into m from public.chat_messages where channel = 'general' order by id desc limit 1;
  if m.id is not null and m.attach->>'k' = 'share' and m.attach->>'folder' = f and m.created_at > now() - interval '30 minutes' then
    ids := m.attach->'ids' || to_jsonb(new.id); names := m.attach->'names';
    if jsonb_array_length(names) < 12 then names := names || to_jsonb(nm); end if;
    rep := m.attach->'rep' || to_jsonb(m.id);
    delete from public.chat_messages where id = m.id;
  else
    ids := jsonb_build_array(new.id); names := jsonb_build_array(nm);
  end if;
  n := jsonb_array_length(ids);
  select string_agg(x, ', ') into b from jsonb_array_elements_text(names) x;
  if n > jsonb_array_length(names) then b := b || ' et ' || (n - jsonb_array_length(names)) || ' de plus'; end if;
  perform public.chat_app('Nouveau dans Partage' || case when f <> '' then ' (' || f || ')' else '' end || ' : ' || b,
    jsonb_build_object('k','share','folder',f,'ids',ids,'names',names,'n',n,'rep',rep));
  return new;
exception when others then
  return new;   -- une annonce ne doit jamais empêcher un partage
end $fn$;
drop trigger if exists shared_recipes_announce on public.shared_recipes;
create trigger shared_recipes_announce after insert or update on public.shared_recipes for each row execute function public.share_announce();

-- pas de notification sur téléphone pour les annonces de l'appli
do $do$ begin
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'chat_push_notify') then
    drop trigger if exists chat_push_notify on public.chat_messages;
    create trigger chat_push_notify after insert on public.chat_messages for each row
      when (coalesce(new.attach->>'t', '') not in ('app', 'sys')) execute function public.chat_push_notify();
  end if;
end $do$;

revoke all on function public.chat_news(text, text, jsonb) from public, anon;
grant execute on function public.chat_news(text, text, jsonb) to authenticated;
revoke all on function public.chat_general_ro(), public.chat_general_guard(), public.chat_general_file_guard(), public.share_announce() from public, anon, authenticated;

create or replace function public.me()
returns json
language sql stable security definer set search_path = public
as $fn$
  select json_build_object(
    'status', coalesce((select status from public.profiles
                        where id = auth.uid()), 'pending'),
    'admin',  public.is_admin(),
    'approval', coalesce((select (value #>> '{}')::boolean
                          from public.settings
                          where key = 'require_approval'), true),
    'perms', coalesce((select perms from public.profiles
                       where id = auth.uid()), '{}'::jsonb),
    'created', (select created_at from public.profiles where id = auth.uid()),
    'general_to', (select value->>'to' from public.settings where key = 'chat_general'),
    'general_ro', public.chat_general_ro())
$fn$;
