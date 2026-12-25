-- ═══ Économat Pro · mise à jour v21 ═══════════════════════════════════
-- « Vu par » et « En ligne » pour tous les comptes actifs (et plus seulement
-- les admins). « Vu par » reste limité aux discussions où l'on participe.

create or replace function public.chat_readers(p_id bigint)
returns json language plpgsql stable security definer set search_path = public
as $fn$
declare m public.chat_messages;
begin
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

create or replace function public.admin_online()
returns json language plpgsql stable security definer set search_path = public
as $fn$
begin
  if not public.is_active() then raise exception 'Compte non actif'; end if;
  return (
    select coalesce(json_agg(x order by x.ago nulls last, lower(x.name)), '[]'::json) from (
      select p.id, public.chat_pname(p.id) as name,
             floor(extract(epoch from now() - s.last_at))::int as ago,
             coalesce(s.last_at > now() - interval '150 seconds', false) as online
      from public.profiles p left join public.presence s on s.user_id = p.id
      where p.status = 'active'
    ) x);
end $fn$;
