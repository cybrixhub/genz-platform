-- =============================================================================
-- Ask GenZ · Foundation
-- Schemas, roles, shared helpers, profiles, private account data, audit log.
--
-- Roles (requirements §Roles): super_admin, admin, moderator, mentor, member.
-- "Guest" is not stored: it is the anon Data API role (signed-out visitors).
-- =============================================================================

-- Helpers live in `private`, which the Data API does not expose.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

create type public.user_role as enum ('super_admin', 'admin', 'moderator', 'mentor', 'member');

-- Matches the UI's Tone type; used for avatars and category colours.
create type public.tone as enum ('violet', 'cyan', 'amber', 'bubblegum', 'ink', 'paper');

-- -----------------------------------------------------------------------------
-- Generic helpers
-- -----------------------------------------------------------------------------

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function private.slugify(input text)
returns text
language sql
immutable
set search_path = ''
as $$
  select trim(both '-' from regexp_replace(lower(coalesce(input, '')), '[^a-z0-9]+', '-', 'g'));
$$;

-- True when the current statement runs with Data API privileges (anon / authenticated).
-- Inside SECURITY DEFINER functions current_user is the owner, so trusted internal
-- writes (workflow triggers, approvals, seeds) are not mistaken for client writes.
create or replace function private.is_api_request()
returns boolean
language sql
stable
set search_path = ''
as $$
  select current_user in ('anon', 'authenticated');
$$;

-- -----------------------------------------------------------------------------
-- Profiles: one per auth user, publicly readable. Nothing sensitive goes here.
-- -----------------------------------------------------------------------------

create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  handle        text unique check (handle ~ '^[a-z0-9_]{3,24}$'),
  display_name  text not null default '' check (char_length(display_name) <= 60),
  avatar_url    text check (avatar_url is null or avatar_url ~ '^https://'),
  bio           text check (char_length(bio) <= 280),
  tone          public.tone not null default 'violet',
  role          public.user_role not null default 'member',
  onboarded_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

comment on table public.profiles is 'Public profile for every account. Roles change only through public.set_user_role().';

create index profiles_role_idx on public.profiles (role) where role <> 'member';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

-- Private account data, readable only by its owner (age is never public).
create table public.account_private (
  user_id     uuid primary key default auth.uid() references public.profiles (id) on delete cascade,
  birth_year  smallint not null check (birth_year >= 1900),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.account_private is 'Owner-only account data. Minimum age is 16 (by birth year).';

create trigger account_private_set_updated_at
  before update on public.account_private
  for each row execute function private.set_updated_at();

create or replace function private.check_minimum_age()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if extract(year from current_date)::int - new.birth_year < 16 then
    raise exception 'You must be at least 16 to use this platform.' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger account_private_check_age
  before insert or update of birth_year on public.account_private
  for each row execute function private.check_minimum_age();

-- -----------------------------------------------------------------------------
-- Role helpers (SECURITY DEFINER so policies can call them without recursion)
-- -----------------------------------------------------------------------------

create or replace function private.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = ''
as $$
  select p.role from public.profiles p where p.id = auth.uid();
$$;

create or replace function private.has_role(variadic roles public.user_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select p.role = any (roles) from public.profiles p where p.id = auth.uid()), false);
$$;

-- Super admins and admins: mentors, questions, assignments, videos.
create or replace function private.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select private.has_role('super_admin', 'admin');
$$;

-- Admins plus moderators: content moderation and reports.
create or replace function private.is_moderator()
returns boolean
language sql
stable
set search_path = ''
as $$
  select private.has_role('super_admin', 'admin', 'moderator');
$$;

create or replace function private.is_onboarded()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select p.onboarded_at is not null from public.profiles p where p.id = auth.uid()), false);
$$;

-- A trusted backend session (SQL editor, migrations, service role) with no end-user JWT.
create or replace function private.is_backend()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '')
         not in ('anon', 'authenticated');
$$;

-- -----------------------------------------------------------------------------
-- Audit log: every staff action on roles, mentors, assignments and videos.
-- Written only by trusted functions; readable by admins.
-- -----------------------------------------------------------------------------

create table public.audit_log (
  id          bigint generated always as identity primary key,
  actor_id    uuid references public.profiles (id) on delete set null,
  action      text not null,
  target_type text not null,
  target_id   uuid,
  details     jsonb not null default '{}',
  created_at  timestamptz not null default now()
);

create index audit_log_created_idx on public.audit_log (created_at desc);
create index audit_log_target_idx  on public.audit_log (target_type, target_id);

create or replace function private.audit(action text, target_type text, target_id uuid, details jsonb default '{}')
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.audit_log (actor_id, action, target_type, target_id, details)
  values (auth.uid(), action, target_type, target_id, coalesce(details, '{}'));
$$;

-- -----------------------------------------------------------------------------
-- New auth user → profile
-- -----------------------------------------------------------------------------

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1), ''), 60)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- -----------------------------------------------------------------------------
-- Profile write guard: role is never client-writable; onboarding completes once,
-- with a handle and a confirmed age.
-- -----------------------------------------------------------------------------

create or replace function private.guard_profile_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not private.is_api_request() then
    return new;
  end if;

  new.id := old.id;
  new.created_at := old.created_at;

  if new.role is distinct from old.role then
    raise exception 'Roles can only be changed with set_user_role().' using errcode = '42501';
  end if;

  if new.onboarded_at is distinct from old.onboarded_at then
    if old.onboarded_at is not null then
      raise exception 'Onboarding is already complete.' using errcode = '23514';
    end if;
    if new.handle is null
       or not exists (select 1 from public.account_private a where a.user_id = new.id) then
      raise exception 'Choose a handle and confirm your age first.' using errcode = '23514';
    end if;
    new.onboarded_at := now();
  end if;

  return new;
end;
$$;

create trigger profiles_guard_update
  before update on public.profiles
  for each row execute function private.guard_profile_update();
