-- Économat Pro · mise à jour v12 : NOTIFICATIONS DE MESSAGES (Web Push)
-- (déjà appliquée sur ton Supabase ; à garder pour une réinstallation)
-- Il faut aussi : la fonction Edge « push-send » (cloud/push-send/index.ts,
-- déployée sans vérification JWT) et une ligne dans push_config avec les clés
-- VAPID (la clé privée n'est PAS dans ce fichier).

create extension if not exists pg_net with schema extensions;

create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  general boolean not null default true,
  ua text,
  created_at timestamptz not null default now()
);
create index if not exists push_subs_user_idx on public.push_subs(user_id);
alter table public.push_subs enable row level security;

create table if not exists public.push_config (
  id int primary key default 1 check (id = 1),
  vapid_public text not null,
  vapid_private text not null,
  call_key text not null,
  fn_url text not null
);
alter table public.push_config enable row level security;
revoke all on public.push_config from anon, authenticated;

create or replace function public.push_subscribe(
  p_endpoint text, p_p256dh text, p_auth text,
  p_general boolean default true, p_ua text default null
)
returns void
language plpgsql security definer set search_path = public
as $fn$
begin
  if not public.is_active() then raise exception 'Compte non actif'; end if;
  if p_endpoint !~ '^https://' or length(p_endpoint) > 1000 then
    raise exception 'Abonnement invalide';
  end if;
  insert into public.push_subs(endpoint, user_id, p256dh, auth, general, ua)
  values (p_endpoint, auth.uid(), p_p256dh, p_auth,
          coalesce(p_general, true), left(p_ua, 200))
  on conflict (endpoint) do update
    set user_id = excluded.user_id, p256dh = excluded.p256dh,
        auth = excluded.auth, general = excluded.general, ua = excluded.ua;
end
$fn$;

create or replace function public.push_unsubscribe(p_endpoint text)
returns void
language sql security definer set search_path = public
as $fn$
  delete from public.push_subs
  where endpoint = p_endpoint and user_id = auth.uid();
$fn$;

revoke all on function public.push_subscribe(text, text, text, boolean, text) from public, anon;
revoke all on function public.push_unsubscribe(text) from public, anon;
grant execute on function public.push_subscribe(text, text, text, boolean, text) to authenticated;
grant execute on function public.push_unsubscribe(text) to authenticated;

create or replace function public.chat_push_notify()
returns trigger
language plpgsql security definer set search_path = public
as $fn$
declare c public.push_config;
begin
  select * into c from public.push_config where id = 1;
  if c is null then return new; end if;
  perform net.http_post(
    url := c.fn_url,
    body := jsonb_build_object('id', new.id),
    headers := jsonb_build_object('Content-Type','application/json',
                                  'x-push-key', c.call_key),
    timeout_milliseconds := 8000);
  return new;
exception when others then
  return new;
end
$fn$;

drop trigger if exists chat_push_notify on public.chat_messages;
create trigger chat_push_notify after insert on public.chat_messages
  for each row execute function public.chat_push_notify();
