-- Économat Pro · mise à jour v13 : une fiche jointe à une recette partagée ne peut plus être effacée
create or replace function public.attachment_in_share(p_id text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.shared_recipes s
    where not s.deleted and s.data -> 'attachments' @> jsonb_build_array(jsonb_build_object('id', p_id)))
$$;
revoke all on function public.attachment_in_share(text) from public, anon;
grant execute on function public.attachment_in_share(text) to authenticated;
drop policy if exists att_delete on public.attachments;
create policy att_delete on public.attachments for delete to authenticated
  using (owner = auth.uid() and is_active() and not public.attachment_in_share(id));
