-- =============================================================================
-- Ask GenZ · Access control
-- 1. Explicit grants (table and column level). A new table gets NO client
--    access until it is added here, whatever the project's default privileges.
-- 2. Row Level Security on every table.
-- Policies wrap auth.uid() and the role helpers in (select ...) so Postgres
-- evaluates them once per statement rather than once per row.
--
-- Who sees what:
--   guest (anon)  public categories, mentors, public questions, published videos
--   member        + own questions (anonymous included), history, notifications
--   mentor        + ONLY their own assignments, videos and assigned questions
--   moderator     + every question (to moderate), reports, hide / unhide
--   admin         + assignments, video review, mentors, audit log
--   super_admin   admin, plus granting or removing admin rights
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Grants
-- -----------------------------------------------------------------------------

revoke all on all tables in schema public from anon, authenticated;
grant all on all tables in schema public to service_role;

-- Public read surface
grant select on
  public.profiles,
  public.categories,
  public.subcategories,
  public.mentor_profiles,
  public.mentor_categories,
  public.video_answers,
  public.discussions,
  public.live_sessions,
  public.testimonials,
  public.category_directory,
  public.mentor_directory,
  public.question_feed
to anon, authenticated;

-- Questions: every column except author_id, so anonymous askers stay anonymous.
-- Clients select explicit columns (or use question_feed), never "*".
grant select (id, code, slug, is_anonymous, public_author_id, category_id, subcategory_id, preferred_mentor_id,
              title, body, attachment_path, status, priority, due_at, is_public, is_hidden, lead_mentor_id,
              view_count, search, status_changed_at, created_at, updated_at)
  on public.questions to anon, authenticated;

grant select on public.my_questions to authenticated;

-- Signed-in writes, limited to the columns clients may set
grant update (handle, display_name, avatar_url, bio, tone, onboarded_at) on public.profiles to authenticated;

grant select, insert (birth_year), update (birth_year) on public.account_private to authenticated;

grant select, insert (category_id), delete on public.user_interests to authenticated;

grant insert (profile_id, slug, title, intro, qualifications, expertise, verified, is_listed),
      update (slug, title, intro, qualifications, expertise, verified, is_listed)
  on public.mentor_profiles to authenticated;
grant insert (mentor_id, category_id), delete on public.mentor_categories to authenticated;

grant insert (category_id, subcategory_id, preferred_mentor_id, title, body, is_anonymous, attachment_path),
      update (category_id, subcategory_id, preferred_mentor_id, title, body, is_anonymous, attachment_path,
              status, priority, due_at, is_public, is_hidden),
      delete
  on public.questions to authenticated;

grant select on public.question_status_history to authenticated;

grant select,
      insert (question_id, mentor_id, due_at, admin_note),
      update (status, due_at, admin_note, decline_reason),
      delete
  on public.question_assignments to authenticated;

grant insert (question_id, title, description, video_url, duration_seconds),
      update (title, description, video_url, duration_seconds, status, review_note),
      delete
  on public.video_answers to authenticated;

grant select, update (read_at) on public.notifications to authenticated;

grant select, insert (title, qualifications, statement, links, category_ids), delete
  on public.mentor_applications to authenticated;

grant select, insert (target_type, target_id, reason, details), update (status)
  on public.reports to authenticated;

grant select on public.audit_log to authenticated;

-- Functions
revoke execute on function public.set_user_role(uuid, public.user_role) from public, anon;
grant execute on function public.set_user_role(uuid, public.user_role) to authenticated, service_role;
revoke execute on function public.review_mentor_application(uuid, boolean, text) from public, anon;
grant execute on function public.review_mentor_application(uuid, boolean, text) to authenticated, service_role;

-- -----------------------------------------------------------------------------
-- Enable RLS everywhere
-- -----------------------------------------------------------------------------

alter table public.profiles                enable row level security;
alter table public.account_private         enable row level security;
alter table public.audit_log               enable row level security;
alter table public.categories              enable row level security;
alter table public.subcategories           enable row level security;
alter table public.user_interests          enable row level security;
alter table public.notifications           enable row level security;
alter table public.mentor_profiles         enable row level security;
alter table public.mentor_categories       enable row level security;
alter table public.questions               enable row level security;
alter table public.question_status_history enable row level security;
alter table public.question_assignments    enable row level security;
alter table public.video_answers           enable row level security;
alter table public.mentor_applications     enable row level security;
alter table public.reports                 enable row level security;
alter table public.discussions             enable row level security;
alter table public.live_sessions           enable row level security;
alter table public.testimonials            enable row level security;

-- -----------------------------------------------------------------------------
-- profiles, account_private
-- -----------------------------------------------------------------------------

create policy "Profiles are public"
  on public.profiles for select to anon, authenticated
  using (true);

create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "Admins update any profile"
  on public.profiles for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Owners read their private data"
  on public.account_private for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Owners add their private data"
  on public.account_private for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Owners update their private data"
  on public.account_private for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Admins read the audit log"
  on public.audit_log for select to authenticated
  using ((select private.is_admin()));

-- -----------------------------------------------------------------------------
-- categories, subcategories, user_interests, notifications
-- -----------------------------------------------------------------------------

create policy "Categories are public"
  on public.categories for select to anon, authenticated
  using (true);

create policy "Subcategories are public"
  on public.subcategories for select to anon, authenticated
  using (true);

create policy "Users see their interests"
  on public.user_interests for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Users add interests"
  on public.user_interests for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Users remove interests"
  on public.user_interests for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "Users read their notifications"
  on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Users mark their notifications read"
  on public.notifications for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- mentor_profiles, mentor_categories
-- -----------------------------------------------------------------------------

create policy "Listed mentors are public"
  on public.mentor_profiles for select to anon, authenticated
  using (is_listed or profile_id = (select auth.uid()) or (select private.is_admin()));

create policy "Admins create mentor profiles"
  on public.mentor_profiles for insert to authenticated
  with check ((select private.is_admin()));

create policy "Mentors update their own profile"
  on public.mentor_profiles for update to authenticated
  using (profile_id = (select auth.uid()))
  with check (profile_id = (select auth.uid()));

create policy "Admins update mentor profiles"
  on public.mentor_profiles for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Mentor categories are public"
  on public.mentor_categories for select to anon, authenticated
  using (true);

create policy "Admins set mentor categories"
  on public.mentor_categories for insert to authenticated
  with check ((select private.is_admin()));

create policy "Admins remove mentor categories"
  on public.mentor_categories for delete to authenticated
  using ((select private.is_admin()));

-- -----------------------------------------------------------------------------
-- questions, status history
-- -----------------------------------------------------------------------------

create policy "Questions: public, own, assigned or staff"
  on public.questions for select to anon, authenticated
  using (
    (is_public and not is_hidden)
    or author_id = (select auth.uid())
    or (select private.is_moderator())
    or private.is_assigned_mentor(id)
  );

create policy "Onboarded users ask questions"
  on public.questions for insert to authenticated
  with check (author_id = (select auth.uid()) and (select private.is_onboarded()));

create policy "Authors update their questions"
  on public.questions for update to authenticated
  using (author_id = (select auth.uid()))
  with check (author_id = (select auth.uid()));

create policy "Moderators and admins update questions"
  on public.questions for update to authenticated
  using ((select private.is_moderator()))
  with check ((select private.is_moderator()));

create policy "Authors delete questions nobody has picked up"
  on public.questions for delete to authenticated
  using ((author_id = (select auth.uid()) and status in ('submitted', 'under_review')) or (select private.is_admin()));

create policy "Askers and staff read status history"
  on public.question_status_history for select to authenticated
  using (private.is_question_author(question_id) or (select private.is_moderator()));

-- -----------------------------------------------------------------------------
-- question_assignments: mentor isolation lives here
-- -----------------------------------------------------------------------------

create policy "Mentors see only their own assignments"
  on public.question_assignments for select to authenticated
  using (mentor_id = (select auth.uid()) or (select private.is_admin()));

create policy "Admins assign mentors"
  on public.question_assignments for insert to authenticated
  with check ((select private.is_admin()));

create policy "Mentors answer their own assignments"
  on public.question_assignments for update to authenticated
  using (mentor_id = (select auth.uid()))
  with check (mentor_id = (select auth.uid()));

create policy "Admins manage assignments"
  on public.question_assignments for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins delete assignments"
  on public.question_assignments for delete to authenticated
  using ((select private.is_admin()));

-- -----------------------------------------------------------------------------
-- video_answers
-- -----------------------------------------------------------------------------

create policy "Published videos are public; mentors see their own"
  on public.video_answers for select to anon, authenticated
  using (status = 'published' or mentor_id = (select auth.uid()) or (select private.is_admin()));

create policy "Mentors record videos"
  on public.video_answers for insert to authenticated
  with check (mentor_id = (select auth.uid()));

create policy "Mentors edit their own videos"
  on public.video_answers for update to authenticated
  using (mentor_id = (select auth.uid()))
  with check (mentor_id = (select auth.uid()));

create policy "Admins review videos"
  on public.video_answers for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Mentors delete drafts; admins delete any"
  on public.video_answers for delete to authenticated
  using ((mentor_id = (select auth.uid()) and status = 'draft') or (select private.is_admin()));

-- -----------------------------------------------------------------------------
-- mentor_applications
-- -----------------------------------------------------------------------------

create policy "Applicants and admins read applications"
  on public.mentor_applications for select to authenticated
  using (applicant_id = (select auth.uid()) or (select private.is_admin()));

create policy "Onboarded members apply"
  on public.mentor_applications for insert to authenticated
  with check (
    applicant_id = (select auth.uid())
    and (select private.is_onboarded())
    and (select private.current_user_role()) = 'member'
  );

create policy "Applicants withdraw pending applications"
  on public.mentor_applications for delete to authenticated
  using (applicant_id = (select auth.uid()) and status = 'pending');

-- -----------------------------------------------------------------------------
-- reports
-- -----------------------------------------------------------------------------

create policy "Users file reports"
  on public.reports for insert to authenticated
  with check (reporter_id = (select auth.uid()));

create policy "Reporters and moderators read reports"
  on public.reports for select to authenticated
  using (reporter_id = (select auth.uid()) or (select private.is_moderator()));

create policy "Moderators resolve reports"
  on public.reports for update to authenticated
  using ((select private.is_moderator()))
  with check ((select private.is_moderator()));

-- -----------------------------------------------------------------------------
-- Display content
-- -----------------------------------------------------------------------------

create policy "Discussions are public"
  on public.discussions for select to anon, authenticated using (true);

create policy "Live sessions are public"
  on public.live_sessions for select to anon, authenticated using (true);

create policy "Published testimonials are public"
  on public.testimonials for select to anon, authenticated using (is_published);
