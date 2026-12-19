-- =============================================================================
-- Ask GenZ · Member features
--
--   video_bookmarks   videos a member saves (owner-only)
--   mentor_follows    mentors a member follows (owner-only)
--   notifications     "question received" for the asker, "new question" for admins
--   realtime          notifications join the supabase_realtime publication, so the
--                     app hears about new messages and status changes at once.
--                     Notification rows are owner-only (RLS) and carry no hidden IDs.
--
-- Additive only: no existing table, column, policy or function changes.
-- =============================================================================

create table public.video_bookmarks (
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  video_id    uuid not null references public.video_answers (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, video_id)
);

create index video_bookmarks_user_idx on public.video_bookmarks (user_id, created_at desc);

create table public.mentor_follows (
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  mentor_id   uuid not null references public.mentor_profiles (profile_id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, mentor_id)
);

create index mentor_follows_user_idx on public.mentor_follows (user_id, created_at desc);

alter table public.video_bookmarks enable row level security;
alter table public.mentor_follows  enable row level security;

revoke all on public.video_bookmarks, public.mentor_follows from anon, authenticated;
grant select, insert (video_id), delete on public.video_bookmarks to authenticated;
grant select, insert (mentor_id), delete on public.mentor_follows to authenticated;

create policy "Members see their saved videos"
  on public.video_bookmarks for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Members save published videos"
  on public.video_bookmarks for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.video_answers v where v.id = video_id and v.status = 'published')
  );

create policy "Members remove saved videos"
  on public.video_bookmarks for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "Members see who they follow"
  on public.mentor_follows for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Members follow listed mentors"
  on public.mentor_follows for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and mentor_id <> (select auth.uid())
    and exists (select 1 from public.mentor_profiles m where m.profile_id = mentor_id and m.is_listed)
  );

create policy "Members unfollow"
  on public.mentor_follows for delete to authenticated
  using (user_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- New questions: tell the asker it arrived and the admins that it is waiting.
-- Admin notifications carry the code and title only, never the asker.
-- -----------------------------------------------------------------------------

create or replace function private.notify_new_question()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.notify(new.author_id, 'question_submitted', 'We got your question: ' || new.code, new.title, new.id);

  perform private.notify(p.id, 'question_new', 'New question to review: ' || new.code, new.title, new.id)
  from public.profiles p
  where p.role in ('admin', 'super_admin') and p.id <> new.author_id;

  return null;
end;
$$;

create trigger questions_notify_new
  after insert on public.questions
  for each row execute function private.notify_new_question();

-- -----------------------------------------------------------------------------
-- Realtime for notifications (hosted projects have this publication).
-- -----------------------------------------------------------------------------

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                     where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications') then
    alter publication supabase_realtime add table public.notifications;
  end if;
end;
$$;

-- -----------------------------------------------------------------------------
-- Tell admins when a mentor answers an assignment or submits a video.
-- (The asker already hears about these through question status changes.)
-- -----------------------------------------------------------------------------

create or replace function private.notify_admins(kind text, title text, body text, question uuid, skip uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  select private.notify(p.id, kind, title, body, question)
  from public.profiles p
  where p.role in ('admin', 'super_admin') and p.id is distinct from skip;
$$;

create or replace function private.notify_assignment_reply()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  q public.questions;
  mentor text;
begin
  if new.status is not distinct from old.status or new.status not in ('accepted', 'declined') then
    return null;
  end if;
  select * into q from public.questions where id = new.question_id;
  select display_name into mentor from public.profiles where id = new.mentor_id;
  perform private.notify_admins(
    'assignment_' || new.status::text,
    coalesce(mentor, 'A mentor') || case when new.status = 'accepted' then ' accepted ' else ' declined ' end || q.code,
    coalesce(new.decline_reason, q.title),
    q.id,
    new.mentor_id);
  return null;
end;
$$;

create trigger question_assignments_notify_admins
  after update of status on public.question_assignments
  for each row execute function private.notify_assignment_reply();

create or replace function private.notify_video_submitted()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  q public.questions;
begin
  if new.status is not distinct from old.status or new.status <> 'submitted' then
    return null;
  end if;
  select * into q from public.questions where id = new.question_id;
  perform private.notify_admins('video_submitted', 'Video answer to review: ' || q.code, new.title, q.id, new.mentor_id);
  return null;
end;
$$;

create trigger video_answers_notify_admins
  after update of status on public.video_answers
  for each row execute function private.notify_video_submitted();

revoke all on function private.notify_new_question(), private.notify_admins(text, text, text, uuid, uuid),
  private.notify_assignment_reply(), private.notify_video_submitted() from public, anon, authenticated;
