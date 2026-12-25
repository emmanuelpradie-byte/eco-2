-- ═══ Économat Pro · mise à jour v20 ═══════════════════════════════════
-- Pour les admins : qui a lu un message, et qui est en ligne.
-- Chaque appli signale sa présence et jusqu'où une discussion a été lue ;
-- seuls les admins peuvent consulter ces informations, et uniquement pour
-- les discussions auxquelles ils participent.

create table if not exists public.presence (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_at timestamptz not null default now()
);
create table if not exists public.chat_reads (
  channel text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  last_id bigint not null,
  at timestamptz not null default now(),
  primary key (channel, user_id)
);
-- aucun accès direct : tout passe par les fonctions ci-dessous
alter table public.presence enable row level security;
alter table public.chat_reads enable row level security;
revoke all on public.presence, public.chat_reads from public, anon, authenticated;

create or replace function public.presence_ping()
returns void language plpgsql security definer set search_path = public
as $fn$
begin
  if not public.is_active() then return; end if;
  insert into public.presence (user_id, last_at) values (auth.uid(), now())
  on conflict (user_id) do update set last_at = now();
end $fn$;

create or replace function public.chat_read(p_channel text, p_id bigint)
returns void language plpgsql security definer set search_path = public
as $fn$
declare mx bigint;
begin
  if not public.chat_can(p_channel) then return; end if;
  select max(id) into mx from public.chat_messages where channel = p_channel;
  if mx is null or p_id is null then return; end if;
  insert into public.chat_reads (channel, user_id, last_id) values (p_channel, auth.uid(), least(p_id, mx))
  on conflict (channel, user_id) do update set last_id = excluded.last_id, at = now()
    where excluded.last_id > public.chat_reads.last_id;
end $fn$;

-- [{id, name, read}] : tous les destinataires du message, sauf son auteur
create or replace function public.chat_readers(p_id bigint)
returns json language plpgsql stable security definer set search_path = public
as $fn$
declare m public.chat_messages;
begin
  if not public.is_admin() then raise exception 'Réservé aux admins'; end if;
  select * into m from public.chat_messages where id = p_id;
  if m.id is null or not public.chat_can(m.channel) then raise exception 'Message inaccessible'; end if;
  return (
    select coalesce(json_agg(x order by lower(x.name)), '[]'::json) from (
      select p.id, public.chat_pname(p.id) as name,
             (exists (select 1 from public.chat_reads r where r.channel = m.channel and r.user_id = p.id and r.last_id >= m.id)
              or exists (select 1 from public.chat_messages o where o.channel = m.channel and o.author = p.id and o.id > m.id
                         and coalesce(o.attach->>'t', '') <> 'sys')) as read
      from public.profiles p
      where p.status = 'active' and p.id is distinct from m.author
        and (m.channel = 'general'
             or (m.channel like 'grp:%' and public.chat_is_member(substr(m.channel, 5)::uuid, p.id))
             or (m.channel like 'dm:%' and p.id::text in (split_part(m.channel, ':', 2), split_part(m.channel, ':', 3))))
    ) x);
end $fn$;

-- [{id, name, ago, online}] : ago = secondes depuis la dernière activité (null = jamais vu)
create or replace function public.admin_online()
returns json language plpgsql stable security definer set search_path = public
as $fn$
begin
  if not public.is_admin() then raise exception 'Réservé aux admins'; end if;
  return (
    select coalesce(json_agg(x order by x.ago nulls last, lower(x.name)), '[]'::json) from (
      select p.id, public.chat_pname(p.id) as name,
             floor(extract(epoch from now() - s.last_at))::int as ago,
             coalesce(s.last_at > now() - interval '150 seconds', false) as online
      from public.profiles p left join public.presence s on s.user_id = p.id
      where p.status = 'active'
    ) x);
end $fn$;

revoke all on function public.presence_ping(), public.chat_read(text, bigint), public.chat_readers(bigint), public.admin_online() from public, anon;
grant execute on function public.presence_ping(), public.chat_read(text, bigint), public.chat_readers(bigint), public.admin_online() to authenticated;
