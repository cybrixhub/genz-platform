-- =============================================================================
-- Ask GenZ · Mentor applications are the only way to become a mentor
--
--   1. Applications carry social/profile links (at least one) and the applicant's
--      contact email, copied from auth by the database, never sent by a client.
--   2. Only super admins review applications: they alone read them (besides the
--      applicant), are notified of new ones, and may approve or reject.
--      Normal admins lose read access to applications.
--   3. Approval copies the introduction to the public profile and lists it.
--   4. set_user_role: only super admins give or take the mentor role, and only to an
--      account with an approved application (or a former mentor being reactivated).
--   5. set_mentor_active(): super admins deactivate / reactivate a mentor without
--      deleting anything.
--
-- Existing rows and accounts are kept (new checks are NOT VALID, so they apply to
-- new and changed rows only); no column or table is dropped. One read policy is
-- replaced (admins → super admins).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Links and contact email
-- -----------------------------------------------------------------------------

alter table public.mentor_applications
  add column youtube_url   text,
  add column instagram_url text,
  add column facebook_url  text,
  add column tiktok_url    text,
  add column other_url     text,
  add column email         text;

alter table public.mentor_applications
  add constraint mentor_applications_youtube_url check (
    youtube_url is null or (char_length(youtube_url) <= 300 and youtube_url ~* '^https://([a-z0-9-]+\.)*(youtube\.com|youtu\.be)/')) not valid,
  add constraint mentor_applications_instagram_url check (
    instagram_url is null or (char_length(instagram_url) <= 300 and instagram_url ~* '^https://([a-z0-9-]+\.)*instagram\.com/')) not valid,
  add constraint mentor_applications_facebook_url check (
    facebook_url is null or (char_length(facebook_url) <= 300 and facebook_url ~* '^https://([a-z0-9-]+\.)*(facebook\.com|fb\.com)/')) not valid,
  add constraint mentor_applications_tiktok_url check (
    tiktok_url is null or (char_length(tiktok_url) <= 300 and tiktok_url ~* '^https://([a-z0-9-]+\.)*tiktok\.com/')) not valid,
  add constraint mentor_applications_other_url check (
    other_url is null or (char_length(other_url) <= 300 and other_url ~* '^https://[a-z0-9-]+(\.[a-z0-9-]+)+(/\S*)?$')) not valid,
  add constraint mentor_applications_has_link check (
    coalesce(youtube_url, instagram_url, facebook_url, tiktok_url, other_url) is not null
    or cardinality(links) > 0) not valid;

-- Signed-in members who apply from their account may send the links too.
-- (email is never granted: the trigger below fills it.)
grant insert (youtube_url, instagram_url, facebook_url, tiktok_url, other_url)
  on public.mentor_applications to authenticated;

-- Runs after mentor_applications_a_guard (alphabetical), for every writer.
create or replace function private.fill_application_contact()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.email := (select u.email from auth.users u where u.id = new.applicant_id);
  return new;
end;
$$;

create trigger mentor_applications_b_contact
  before insert on public.mentor_applications
  for each row execute function private.fill_application_contact();

-- -----------------------------------------------------------------------------
-- 2. Super admins only: read access and new-application alerts
-- -----------------------------------------------------------------------------

create or replace function private.is_super_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select private.has_role('super_admin');
$$;

drop policy "Applicants and admins read applications" on public.mentor_applications;

create policy "Applicants and super admins read applications"
  on public.mentor_applications for select to authenticated
  using (applicant_id = (select auth.uid()) or (select private.is_super_admin()));

create or replace function private.notify_new_application()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  applicant text;
begin
  select nullif(p.display_name, '') into applicant from public.profiles p where p.id = new.applicant_id;
  perform private.notify(p.id, 'mentor_application_new',
                         'New mentor application: ' || coalesce(applicant, 'an applicant'),
                         new.title, null)
  from public.profiles p
  where p.role = 'super_admin' and p.id <> new.applicant_id;
  perform private.notify(new.applicant_id, 'mentor_application',
                         'We got your mentor application',
                         'Our team reviews every application. You can keep using your account as a member until then.');
  return null;
end;
$$;

create trigger mentor_applications_notify
  after insert on public.mentor_applications
  for each row execute function private.notify_new_application();

-- -----------------------------------------------------------------------------
-- 3. Review: same rules as before, plus the introduction on the profile
-- -----------------------------------------------------------------------------

create or replace function public.review_mentor_application(application_id uuid, approve boolean, note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  app public.mentor_applications;
  applicant_role public.user_role;
  base_slug text;
  intro text;
begin
  if not (private.is_super_admin() or private.is_backend()) then
    raise exception 'Only a super admin can review mentor applications.' using errcode = '42501';
  end if;

  -- Row lock: two admins pressing Approve at once can't both succeed.
  select * into app from public.mentor_applications where id = application_id for update;
  if not found then
    raise exception 'Application not found.' using errcode = 'P0002';
  end if;
  if app.status <> 'pending' then
    raise exception 'This application has already been reviewed.' using errcode = '23514';
  end if;

  select p.role into applicant_role from public.profiles p where p.id = app.applicant_id for update;
  if approve and applicant_role not in ('member', 'mentor') then
    raise exception 'This account has a staff role and can''t become a mentor.' using errcode = '23514';
  end if;

  update public.mentor_applications
  set status = case when approve then 'approved'::public.application_status else 'rejected'::public.application_status end,
      review_note = note,
      reviewed_by = auth.uid(),
      reviewed_at = now()
  where id = application_id;

  if approve then
    update public.profiles set role = 'mentor' where id = app.applicant_id and role = 'member';

    intro := case when char_length(app.statement) <= 300 then app.statement
                  else rtrim(left(app.statement, 297)) || '…' end;
    base_slug := coalesce(nullif(private.slugify((select p.display_name from public.profiles p where p.id = app.applicant_id)), ''), 'mentor');

    insert into public.mentor_profiles (profile_id, slug, title, intro, qualifications, is_listed)
    values (app.applicant_id,
            left(base_slug, 60) || '-' || left(replace(app.applicant_id::text, '-', ''), 4),
            app.title, intro, app.qualifications, true)
    on conflict (profile_id) do update
      set title = excluded.title, intro = excluded.intro,
          qualifications = excluded.qualifications, is_listed = true;

    insert into public.mentor_categories (mentor_id, category_id)
    select app.applicant_id, c.id from public.categories c where c.id = any (app.category_ids)
    on conflict do nothing;
  end if;

  perform private.notify(app.applicant_id, 'mentor_application',
                         case when approve then 'Welcome aboard: you''re now a mentor'
                              else 'Your mentor application was not approved' end,
                         coalesce(note, case when approve then 'Log in again to open the mentor portal.' else '' end));
  perform private.audit(case when approve then 'mentor_application.approved' else 'mentor_application.rejected' end,
                        'mentor_application', application_id, jsonb_build_object('note', note, 'applicant', app.applicant_id));
end;
$$;

-- -----------------------------------------------------------------------------
-- 4. Roles: "mentor" only through an approved application
-- -----------------------------------------------------------------------------

create or replace function public.set_user_role(target uuid, new_role public.user_role)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_role public.user_role := private.current_user_role();
  old_role public.user_role;
begin
  select p.role into old_role from public.profiles p where p.id = target for update;
  if not found then
    raise exception 'User not found.' using errcode = 'P0002';
  end if;

  if not private.is_backend() then
    if caller_role is null or caller_role not in ('super_admin', 'admin') then
      raise exception 'Only administrators can change roles.' using errcode = '42501';
    end if;
    if target = auth.uid() then
      raise exception 'You can''t change your own role.' using errcode = '42501';
    end if;
    if caller_role <> 'super_admin'
       and (new_role in ('super_admin', 'admin') or old_role in ('super_admin', 'admin')) then
      raise exception 'Only a super admin can grant or remove admin rights.' using errcode = '42501';
    end if;
    -- New: giving or taking the mentor role is a super admin decision.
    if (new_role = 'mentor' or old_role = 'mentor') and new_role is distinct from old_role
       and caller_role <> 'super_admin' then
      raise exception 'Only a super admin can make or remove mentors.' using errcode = '42501';
    end if;
    -- New: nobody is made a mentor by hand. Reactivating a former mentor is allowed.
    if new_role = 'mentor' and old_role <> 'mentor'
       and not exists (select 1 from public.mentor_applications a where a.applicant_id = target and a.status = 'approved')
       and not exists (select 1 from public.mentor_profiles m where m.profile_id = target) then
      raise exception 'Mentors join through an approved mentor application.' using errcode = '42501';
    end if;
  end if;

  if new_role = old_role then
    return;
  end if;

  update public.profiles set role = new_role where id = target;

  if old_role = 'mentor' then
    update public.mentor_profiles set is_listed = false where profile_id = target;
    update public.question_assignments set status = 'cancelled'
    where mentor_id = target and status in ('pending', 'accepted');
  end if;

  perform private.audit('role.changed', 'profile', target,
                        jsonb_build_object('from', old_role, 'to', new_role));
end;
$$;

-- -----------------------------------------------------------------------------
-- 5. Deactivate / reactivate a mentor. Nothing is deleted: the profile, videos,
--    assignments and history stay. Deactivated mentors use the member dashboard.
-- -----------------------------------------------------------------------------

create or replace function public.set_mentor_active(mentor uuid, active boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (private.is_super_admin() or private.is_backend()) then
    raise exception 'Only a super admin can deactivate or reactivate mentors.' using errcode = '42501';
  end if;
  if not exists (select 1 from public.mentor_profiles m where m.profile_id = mentor) then
    raise exception 'This account has never been a mentor.' using errcode = 'P0002';
  end if;

  if active then
    perform public.set_user_role(mentor, 'mentor');   -- refuses staff accounts and self-changes
    update public.mentor_profiles set is_listed = true where profile_id = mentor;
  else
    perform public.set_user_role(mentor, 'member');   -- unlists and cancels open assignments
  end if;

  perform private.notify(mentor, 'mentor_status',
                         case when active then 'Your mentor account is active again'
                              else 'Your mentor account was paused' end,
                         case when active then 'Log in again to open the mentor portal.'
                              else 'Your answers stay published. Contact the team with questions.' end);
  perform private.audit(case when active then 'mentor.reactivated' else 'mentor.deactivated' end,
                        'profile', mentor, '{}');
end;
$$;

revoke all on function public.set_mentor_active(uuid, boolean) from public, anon;
grant execute on function public.set_mentor_active(uuid, boolean) to authenticated, service_role;

revoke all on function private.fill_application_contact(), private.notify_new_application()
  from public, anon, authenticated;
