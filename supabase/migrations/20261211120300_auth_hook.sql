-- =============================================================================
-- Ask GenZ · Custom access token hook
-- Adds `user_role` to every JWT so the app can route by role without a query.
-- Authorization itself never trusts this claim alone: RLS reads profiles.role.
-- Enable it in the dashboard: Authentication → Hooks → Customize Access Token
-- → public.custom_access_token_hook (config.jsonc does this for local stacks).
-- =============================================================================

create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  claims jsonb;
  role_value public.user_role;
begin
  select p.role into role_value
  from public.profiles p
  where p.id = (event ->> 'user_id')::uuid;

  claims := coalesce(event -> 'claims', '{}'::jsonb);
  claims := jsonb_set(claims, '{user_role}', to_jsonb(coalesce(role_value, 'member'::public.user_role)::text));

  return jsonb_set(event, '{claims}', claims);
end;
$$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.custom_access_token_hook(jsonb) to supabase_auth_admin;
revoke execute on function public.custom_access_token_hook(jsonb) from authenticated, anon, public;

grant select on table public.profiles to supabase_auth_admin;

create policy "Auth service reads roles"
  on public.profiles for select to supabase_auth_admin
  using (true);
