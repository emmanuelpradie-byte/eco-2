-- ═══ Économat Pro · mise à jour v17 ═══════════════════════════════════
-- 1. Historique des recettes (« rh ») et bons types (« tpl ») synchronisés
-- 2. me() donne la date de création du compte (présentation aux nouveaux)
alter table public.user_docs drop constraint if exists user_docs_kind_check;
alter table public.user_docs add constraint user_docs_kind_check
  check (kind = any (array['ing','rec','sup','ord','cfg','bk','shd','rh','tpl']));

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
    'created', (select created_at from public.profiles where id = auth.uid()))
$fn$;
