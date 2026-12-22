-- ═══ Économat Pro · mise à jour v18 ═══════════════════════════════════
-- Le salon général peut être remplacé par un groupe : réglage
--   settings.chat_general = {"to":"grp:<identifiant du groupe>"}
-- Sans ce réglage, rien ne change. Le supprimer rouvre le salon général.
create or replace function public.chat_can(p_channel text)
returns boolean
language plpgsql stable security definer set search_path = public
as $fn$
declare
  a text; b text; other text;
begin
  if not public.is_active() then return false; end if;
  if p_channel = 'general' then
    return not exists (select 1 from public.settings where key = 'chat_general' and value->>'to' is not null);
  end if;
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
    'general_to', (select value->>'to' from public.settings where key = 'chat_general'))
$fn$;
