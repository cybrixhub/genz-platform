-- =============================================================================
-- Ask GenZ · Content and workflow
--
--   categories / subcategories   the 8 topic areas from the requirements (§3),
--                                inserted here because they are product content
--   mentor_profiles              created or approved by admins only
--   questions                    unique AG-code, anonymous option, 9 statuses
--   question_assignments         admin assigns one or more mentors
--   video_answers                draft → submitted → under review →
--                                approved / rejected → published
--   question_status_history      every status change, for tracking
--   notifications                in-app alerts produced by the workflow
--   reports                      moderation inbox
--   discussions, live_sessions,
--   testimonials                 display content until their phases ship
--
-- Question status is driven by the workflow, not typed in by hand:
--   submitted         asker creates the question
--   under_review      admin starts reviewing (or every mentor declined)
--   assigned          admin assigns a mentor
--   accepted          a mentor accepts
--   in_progress       that mentor starts a video draft (or a video is rejected)
--   answer_submitted  mentor submits the video
--   admin_review      admin reviews the video
--   published         admin publishes the video
--   closed            asker withdraws it, or an admin closes it
-- =============================================================================

create type public.question_status as enum (
  'submitted', 'under_review', 'assigned', 'accepted', 'in_progress',
  'answer_submitted', 'admin_review', 'published', 'closed'
);
create type public.question_priority  as enum ('normal', 'urgent');
create type public.assignment_status  as enum ('pending', 'accepted', 'declined', 'cancelled', 'completed');
create type public.video_status       as enum ('draft', 'submitted', 'under_review', 'approved', 'rejected', 'published');
create type public.application_status as enum ('pending', 'approved', 'rejected');
create type public.report_target      as enum ('question', 'video', 'profile', 'discussion');
create type public.report_reason      as enum ('spam', 'harassment', 'hate', 'misinformation', 'self_harm', 'other');
create type public.report_status      as enum ('open', 'actioned', 'dismissed');

-- -----------------------------------------------------------------------------
-- Categories and subcategories
-- -----------------------------------------------------------------------------

create table public.categories (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9-]{2,60}$'),
  letter       char(1) not null unique,
  name         text not null check (char_length(name) between 2 and 60),
  short_name   text not null check (char_length(short_name) between 2 and 20),
  description  text not null default '' check (char_length(description) <= 200),
  icon         text not null check (icon in ('sparkles', 'landmark', 'users', 'brain', 'cpu', 'graduation', 'heart', 'flag')),
  tone         public.tone not null,
  sort_order   smallint not null default 0
);

create table public.subcategories (
  id           uuid primary key default gen_random_uuid(),
  category_id  uuid not null references public.categories (id) on delete cascade,
  slug         text not null check (slug ~ '^[a-z0-9-]{2,60}$'),
  name         text not null check (char_length(name) between 2 and 60),
  sort_order   smallint not null default 0,
  unique (category_id, slug)
);

create index subcategories_category_idx on public.subcategories (category_id, sort_order);

with cat (slug, letter, name, short_name, description, icon, tone, sort_order, subtopics) as (
  values
  ('religion-faith-spirituality', 'A', 'Religion, Faith & Spirituality', 'Faith',
   'God, doubt, meaning and the big questions about belief.', 'sparkles', 'violet', 1,
   array['Islam and Contemporary Questions', 'Atheism', 'Agnosticism', 'Ilhad (الحاد)', 'Faith and Reason',
         'Existence of God', 'Science and Religion', 'Philosophy of Religion', 'Purpose of Life', 'Religious Doubts',
         'Morality and Ethics', 'Comparative Religion', 'Spirituality', 'Modern Religious Challenges']),
  ('ideologies-political-philosophy', 'B', 'Ideologies & Political Philosophy', 'Ideologies',
   'The -isms that shape countries, economies and arguments online.', 'landmark', 'amber', 2,
   array['Capitalism', 'Socialism', 'Communism', 'Liberalism', 'Conservatism', 'Secularism', 'Democracy',
         'Nationalism', 'Feminism', 'Marxism', 'Individualism', 'Political Philosophy', 'Freedom of Expression',
         'Human Rights']),
  ('culture-society', 'C', 'Culture & Society', 'Culture',
   'Family, identity, expectations and growing up between cultures.', 'users', 'bubblegum', 3,
   array['Gen Z Culture', 'Western vs Eastern Culture', 'Cultural Identity', 'Family Systems',
         'Marriage and Relationships', 'Social Expectations', 'Peer Pressure', 'Social Media Influence',
         'Gender Roles', 'Modern Society', 'Cultural Conflicts', 'Identity and Belonging']),
  ('psychology-personal-development', 'D', 'Psychology & Personal Development', 'Psychology',
   'Anxiety, overthinking, confidence and finding direction.', 'brain', 'cyan', 4,
   array['Self-Identity', 'Confidence', 'Anxiety and Stress', 'Emotional Intelligence', 'Decision Making',
         'Personal Growth', 'Discipline', 'Motivation', 'Overthinking', 'Loneliness', 'Purpose and Direction',
         'Career Confusion']),
  ('science-technology-modern-world', 'E', 'Science, Technology & Modern World', 'Science & Tech',
   'AI, the universe, algorithms and where the future is heading.', 'cpu', 'violet', 5,
   array['Artificial Intelligence', 'Future of Technology', 'Science and Philosophy', 'Human Evolution',
         'Space and Universe', 'Scientific Thinking', 'Digital Privacy', 'Social Media Algorithms',
         'Technology Ethics', 'Future of Employment']),
  ('education-career', 'F', 'Education & Career', 'Career',
   'University, freelancing, money and choosing a path.', 'graduation', 'amber', 6,
   array['University Life', 'Career Selection', 'Higher Education', 'Entrepreneurship', 'Freelancing',
         'Remote Work', 'Financial Literacy', 'Job Market', 'Skills Development', 'Career Opportunities']),
  ('relationships-lifestyle', 'G', 'Relationships & Lifestyle', 'Relationships',
   'Friends, family, marriage, boundaries and balance.', 'heart', 'bubblegum', 7,
   array['Friendship', 'Marriage', 'Family Relationships', 'Healthy Boundaries', 'Modern Relationships',
         'Social Responsibilities', 'Lifestyle Choices', 'Work-Life Balance']),
  ('pakistan-contemporary-issues', 'H', 'Pakistan & Contemporary Issues', 'Pakistan',
   'Youth, the economy, the constitution and the country we''re building.', 'flag', 'cyan', 8,
   array['Pakistan''s Social Challenges', 'Youth Leadership', 'Constitution and Citizenship', 'Economic Challenges',
         'Education System', 'Social Justice', 'Media Literacy', 'Political Awareness', 'National Identity',
         'Community Development'])
),
inserted as (
  insert into public.categories (slug, letter, name, short_name, description, icon, tone, sort_order)
  select slug, letter, name, short_name, description, icon, tone::public.tone, sort_order from cat
  returning id, slug
)
insert into public.subcategories (category_id, slug, name, sort_order)
select i.id, private.slugify(s.name), s.name, s.ord
from inserted i
join cat c on c.slug = i.slug
cross join lateral unnest(c.subtopics) with ordinality as s (name, ord);

-- Categories a member follows (picked during onboarding).
create table public.user_interests (
  user_id      uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  category_id  uuid not null references public.categories (id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (user_id, category_id)
);

-- -----------------------------------------------------------------------------
-- Notifications (written only by workflow functions)
-- -----------------------------------------------------------------------------

create table public.notifications (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  kind         text not null,
  title        text not null,
  body         text not null default '',
  question_id  uuid,               -- foreign key added after questions exists
  read_at      timestamptz,
  created_at   timestamptz not null default now()
);

create index notifications_user_idx on public.notifications (user_id, created_at desc);

create or replace function private.notify(recipient uuid, kind text, title text, body text default '', question uuid default null)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.notifications (user_id, kind, title, body, question_id)
  select recipient, kind, title, coalesce(body, ''), question
  where recipient is not null;
$$;

-- -----------------------------------------------------------------------------
-- Mentors: accounts are created or approved by admins (never self-service)
-- -----------------------------------------------------------------------------

create table public.mentor_profiles (
  profile_id      uuid primary key references public.profiles (id) on delete cascade,
  slug            text not null unique check (slug ~ '^[a-z0-9-]{2,80}$'),
  title           text not null check (char_length(title) between 2 and 80),
  intro           text not null default '' check (char_length(intro) <= 300),
  qualifications  text not null default '' check (char_length(qualifications) <= 300),
  expertise       text[] not null default '{}' check (cardinality(expertise) <= 8),
  verified        boolean not null default false,
  is_listed       boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create trigger mentor_profiles_set_updated_at
  before update on public.mentor_profiles
  for each row execute function private.set_updated_at();

create table public.mentor_categories (
  mentor_id    uuid not null references public.mentor_profiles (profile_id) on delete cascade,
  category_id  uuid not null references public.categories (id) on delete cascade,
  primary key (mentor_id, category_id)
);

create index mentor_categories_category_idx on public.mentor_categories (category_id);

-- Only accounts with the mentor role get a mentor profile. Mentors may edit
-- their intro, qualifications and expertise; title, slug, verification and
-- listing stay with admins.
create or replace function private.guard_mentor_profile()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if not exists (select 1 from public.profiles p where p.id = new.profile_id and p.role = 'mentor') then
      raise exception 'Give the account the mentor role first.' using errcode = '23514';
    end if;
    return new;
  end if;

  if private.is_api_request() and not private.is_admin() then
    new.profile_id := old.profile_id;
    new.slug := old.slug;
    new.title := old.title;
    new.verified := old.verified;
    new.is_listed := old.is_listed;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;

create trigger mentor_profiles_guard
  before insert or update on public.mentor_profiles
  for each row execute function private.guard_mentor_profile();

-- -----------------------------------------------------------------------------
-- Questions
-- -----------------------------------------------------------------------------

create sequence private.question_code_seq start 10001;

create table public.questions (
  id                   uuid primary key default gen_random_uuid(),
  code                 text not null unique,
  slug                 text not null unique,
  -- The real asker. Never granted to clients: use public_author_id, which is
  -- null for anonymous questions, or the my_questions view.
  author_id            uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  is_anonymous         boolean not null default false,
  public_author_id     uuid generated always as (case when is_anonymous then null else author_id end) stored,
  category_id          uuid not null references public.categories (id),
  subcategory_id       uuid not null references public.subcategories (id),
  preferred_mentor_id  uuid references public.mentor_profiles (profile_id) on delete set null,
  title                text not null check (char_length(title) between 15 and 150),
  body                 text not null default '' check (char_length(body) <= 5000),
  -- Path inside the private "question-attachments" storage bucket.
  attachment_path      text check (attachment_path is null or attachment_path ~ '^[0-9a-f-]{36}/[^/]{1,200}$'),
  status               public.question_status not null default 'submitted',
  priority             public.question_priority not null default 'normal',
  due_at               timestamptz,
  is_public            boolean not null default false,
  is_hidden            boolean not null default false,
  lead_mentor_id       uuid references public.mentor_profiles (profile_id) on delete set null,
  view_count           integer not null default 0,
  search               tsvector generated always as (
                         setweight(to_tsvector('english', title), 'A') ||
                         setweight(to_tsvector('english', body), 'B')
                       ) stored,
  status_changed_at    timestamptz not null default now(),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

comment on column public.questions.is_public is
  'Set by admins after review. Until then only the asker, staff and assigned mentors can see the question.';

create index questions_search_idx    on public.questions using gin (search);
create index questions_feed_idx      on public.questions (status_changed_at desc) where is_public and not is_hidden;
create index questions_category_idx  on public.questions (category_id, created_at desc);
create index questions_author_idx    on public.questions (author_id);
create index questions_queue_idx     on public.questions (status, priority desc, created_at) where status in ('submitted', 'under_review');

alter table public.notifications
  add constraint notifications_question_fk foreign key (question_id) references public.questions (id) on delete cascade;

create trigger questions_set_updated_at
  before update on public.questions
  for each row execute function private.set_updated_at();

create or replace function private.next_question_code()
returns text
language sql
security definer
set search_path = ''
as $$
  select 'AG-' || nextval('private.question_code_seq')::text;
$$;

-- Runs as the owner: clients can't read author_id, so they couldn't count this themselves.
create or replace function private.questions_asked_last_hour()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::int from public.questions q
  where q.author_id = auth.uid() and q.created_at > now() - interval '1 hour';
$$;

-- Clients control content fields only. Status, visibility and workflow fields
-- belong to the workflow and to staff.
create or replace function private.guard_question_write()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  hidden boolean;
begin
  if not private.is_api_request() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.author_id := auth.uid();
    new.code := null;              -- always generated
    new.slug := null;
    new.status := 'submitted';
    new.priority := 'normal';
    new.due_at := null;
    new.is_public := false;
    new.is_hidden := false;
    new.lead_mentor_id := null;
    new.view_count := 0;
    new.created_at := now();

    if private.questions_asked_last_hour() >= 10 then
      raise exception 'You''ve asked 10 questions in the last hour. Try again later.' using errcode = 'P0001';
    end if;
    return new;
  end if;

  -- UPDATE: identity and workflow-owned fields never change from a client.
  new.id := old.id;
  new.code := old.code;
  new.slug := old.slug;
  new.author_id := old.author_id;
  new.lead_mentor_id := old.lead_mentor_id;
  new.view_count := old.view_count;
  new.created_at := old.created_at;

  if private.is_admin() then
    if new.status = 'published' and old.status <> 'published' and not private.has_published_video(old.id) then
      raise exception 'Publish a video answer first.' using errcode = '23514';
    end if;
    return new;
  end if;

  if old.author_id = auth.uid() then
    new.is_public := old.is_public;
    new.priority := old.priority;
    new.due_at := old.due_at;
    if not private.is_moderator() then
      new.is_hidden := old.is_hidden;
    end if;

    if new.status is distinct from old.status and new.status <> 'closed' then
      raise exception 'You can close your question, but its other statuses come from the review workflow.'
        using errcode = '42501';
    end if;

    if old.status not in ('submitted', 'under_review') and (
         new.title is distinct from old.title
      or new.body is distinct from old.body
      or new.category_id is distinct from old.category_id
      or new.subcategory_id is distinct from old.subcategory_id
      or new.preferred_mentor_id is distinct from old.preferred_mentor_id
      or new.is_anonymous is distinct from old.is_anonymous
      or new.attachment_path is distinct from old.attachment_path) then
      raise exception 'Questions can''t be edited once a mentor has been assigned.' using errcode = '23514';
    end if;
    return new;
  end if;

  -- Moderators (the only other role the policies let through) may only hide or unhide.
  hidden := new.is_hidden;
  new.is_anonymous := old.is_anonymous;
  new.category_id := old.category_id;
  new.subcategory_id := old.subcategory_id;
  new.preferred_mentor_id := old.preferred_mentor_id;
  new.title := old.title;
  new.body := old.body;
  new.attachment_path := old.attachment_path;
  new.status := old.status;
  new.priority := old.priority;
  new.due_at := old.due_at;
  new.is_public := old.is_public;
  new.is_hidden := hidden;
  return new;
end;
$$;

-- Code, slug, category consistency and status timestamp, for every writer.
create or replace function private.prepare_question()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  base text;
begin
  if new.code is null then
    new.code := private.next_question_code();
  end if;

  if new.slug is null then
    base := left(private.slugify(new.title), 70);
    new.slug := trim(both '-' from coalesce(nullif(base, ''), 'question')) || '-' || lower(new.code);
  end if;

  if not exists (select 1 from public.subcategories s
                 where s.id = new.subcategory_id and s.category_id = new.category_id) then
    raise exception 'That subcategory belongs to a different category.' using errcode = '23514';
  end if;

  if new.preferred_mentor_id is not null
     and (tg_op = 'INSERT' or new.preferred_mentor_id is distinct from old.preferred_mentor_id)
     and not exists (select 1 from public.mentor_profiles m
                     join public.profiles p on p.id = m.profile_id
                     where m.profile_id = new.preferred_mentor_id and m.is_listed and p.role = 'mentor') then
    raise exception 'Choose a listed mentor, or leave it to us.' using errcode = '23514';
  end if;

  if tg_op = 'INSERT' or new.status is distinct from old.status then
    new.status_changed_at := now();
  end if;

  return new;
end;
$$;

-- Trigger names run alphabetically: guard first, then prepare.
create trigger questions_a_guard
  before insert or update on public.questions
  for each row execute function private.guard_question_write();

create trigger questions_b_prepare
  before insert or update on public.questions
  for each row execute function private.prepare_question();

create or replace function private.is_question_author(question uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.questions q where q.id = question and q.author_id = auth.uid());
$$;

-- -----------------------------------------------------------------------------
-- Status history + asker notifications
-- -----------------------------------------------------------------------------

create table public.question_status_history (
  id           bigint generated always as identity primary key,
  question_id  uuid not null references public.questions (id) on delete cascade,
  from_status  public.question_status,
  to_status    public.question_status not null,
  changed_by   uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now()
);

create index question_status_history_question_idx on public.question_status_history (question_id, created_at);

create or replace function private.status_label(status public.question_status)
returns text
language sql
immutable
set search_path = ''
as $$
  select case status
    when 'submitted'        then 'Submitted'
    when 'under_review'     then 'Under review'
    when 'assigned'         then 'Assigned to a mentor'
    when 'accepted'         then 'Accepted by a mentor'
    when 'in_progress'      then 'In progress'
    when 'answer_submitted' then 'Answer submitted'
    when 'admin_review'     then 'Answer under review'
    when 'published'        then 'Answer published'
    when 'closed'           then 'Closed'
  end;
$$;

create or replace function private.track_question_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.status is not distinct from old.status then
    return null;
  end if;

  insert into public.question_status_history (question_id, from_status, to_status, changed_by)
  values (new.id, case when tg_op = 'UPDATE' then old.status end, new.status, auth.uid());

  if tg_op = 'UPDATE' and new.author_id is distinct from auth.uid() then
    perform private.notify(
      new.author_id,
      'question_status',
      new.code || ': ' || private.status_label(new.status),
      new.title,
      new.id
    );
  end if;
  return null;
end;
$$;

create trigger questions_track_status
  after insert or update of status on public.questions
  for each row execute function private.track_question_status();

-- -----------------------------------------------------------------------------
-- Assignments: admins assign one or more mentors; mentors accept or decline
-- -----------------------------------------------------------------------------

create table public.question_assignments (
  id              uuid primary key default gen_random_uuid(),
  question_id     uuid not null references public.questions (id) on delete cascade,
  mentor_id       uuid not null references public.mentor_profiles (profile_id) on delete cascade,
  assigned_by     uuid references public.profiles (id) on delete set null,
  status          public.assignment_status not null default 'pending',
  due_at          timestamptz,
  admin_note      text check (char_length(admin_note) <= 1000),
  decline_reason  text check (char_length(decline_reason) <= 500),
  responded_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (question_id, mentor_id)
);

create index question_assignments_mentor_idx on public.question_assignments (mentor_id, status, due_at);

create trigger question_assignments_set_updated_at
  before update on public.question_assignments
  for each row execute function private.set_updated_at();

create or replace function private.is_assigned_mentor(question uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.question_assignments a
                 where a.question_id = question and a.mentor_id = auth.uid()
                   and a.status in ('pending', 'accepted', 'completed'));
$$;

create or replace function private.guard_assignment_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if not exists (select 1 from public.profiles p where p.id = new.mentor_id and p.role = 'mentor') then
      raise exception 'Only mentors can be assigned.' using errcode = '23514';
    end if;
    if exists (select 1 from public.questions q where q.id = new.question_id and q.status in ('published', 'closed')) then
      raise exception 'This question is already finished.' using errcode = '23514';
    end if;
    if private.is_api_request() then
      new.assigned_by := auth.uid();
      new.status := 'pending';
      new.decline_reason := null;
      new.responded_at := null;
      new.created_at := now();
    end if;
    return new;
  end if;

  if not private.is_api_request() then
    return new;
  end if;

  new.id := old.id;
  new.question_id := old.question_id;
  new.mentor_id := old.mentor_id;
  new.assigned_by := old.assigned_by;
  new.created_at := old.created_at;

  if private.is_admin() then
    new.decline_reason := old.decline_reason;
    new.responded_at := old.responded_at;
    if new.status is distinct from old.status
       and not (new.status = 'cancelled' and old.status in ('pending', 'accepted')) then
      raise exception 'Admins can cancel an assignment; the mentor accepts or declines it.' using errcode = '23514';
    end if;
    return new;
  end if;

  -- The assigned mentor.
  new.due_at := old.due_at;
  new.admin_note := old.admin_note;
  if new.status is distinct from old.status then
    if not (old.status = 'pending' and new.status in ('accepted', 'declined')) then
      raise exception 'This assignment can''t move from % to %.', old.status, new.status using errcode = '23514';
    end if;
    new.responded_at := now();
  else
    new.decline_reason := old.decline_reason;
  end if;
  return new;
end;
$$;

create trigger question_assignments_a_guard
  before insert or update on public.question_assignments
  for each row execute function private.guard_assignment_write();

-- Moves the question through the workflow as assignments change.
create or replace function private.sync_assignment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  q public.questions;
begin
  select * into q from public.questions where id = new.question_id;

  if tg_op = 'INSERT' then
    if q.status in ('submitted', 'under_review') then
      update public.questions set status = 'assigned' where id = q.id;
    end if;
    perform private.notify(new.mentor_id, 'assignment_new', 'New question assigned: ' || q.code, q.title, q.id);
    perform private.audit('assignment.created', 'question_assignment', new.id,
                          jsonb_build_object('question', q.code, 'mentor', new.mentor_id, 'due_at', new.due_at));
    return null;
  end if;

  if new.status is not distinct from old.status then
    return null;
  end if;

  if new.status = 'accepted' then
    update public.questions
    set lead_mentor_id = coalesce(lead_mentor_id, new.mentor_id),
        status = case when status = 'assigned' then 'accepted'::public.question_status else status end
    where id = q.id;

  elsif new.status in ('declined', 'cancelled') then
    update public.questions
    set lead_mentor_id = case when lead_mentor_id = new.mentor_id
                              then (select a.mentor_id from public.question_assignments a
                                    where a.question_id = q.id and a.status = 'accepted' and a.id <> new.id
                                    order by a.responded_at limit 1)
                              else lead_mentor_id end
    where id = q.id;

    if not exists (select 1 from public.question_assignments a
                   where a.question_id = q.id and a.id <> new.id and a.status in ('pending', 'accepted'))
       and q.status in ('assigned', 'accepted', 'in_progress') then
      update public.questions set status = 'under_review' where id = q.id;
    end if;

    if new.status = 'cancelled' then
      perform private.notify(new.mentor_id, 'assignment_cancelled', 'Assignment cancelled: ' || q.code, q.title, q.id);
    end if;
  end if;

  perform private.audit('assignment.' || new.status::text, 'question_assignment', new.id,
                        jsonb_build_object('question', q.code, 'mentor', new.mentor_id));
  return null;
end;
$$;

create trigger question_assignments_sync
  after insert or update of status on public.question_assignments
  for each row execute function private.sync_assignment();

-- -----------------------------------------------------------------------------
-- Video answers: mentors record, admins review and publish
-- -----------------------------------------------------------------------------

create table public.video_answers (
  id                uuid primary key default gen_random_uuid(),
  question_id       uuid not null references public.questions (id) on delete cascade,
  mentor_id         uuid not null references public.mentor_profiles (profile_id) on delete cascade,
  assignment_id     uuid references public.question_assignments (id) on delete set null,
  title             text not null check (char_length(title) between 5 and 120),
  description       text not null default '' check (char_length(description) <= 2000),
  -- A YouTube link or a signed storage URL; required before submitting.
  video_url         text check (video_url is null or video_url ~ '^https://'),
  duration_seconds  integer check (duration_seconds > 0),
  status            public.video_status not null default 'draft',
  review_note       text check (char_length(review_note) <= 1000),
  submitted_at      timestamptz,
  reviewed_by       uuid references public.profiles (id) on delete set null,
  reviewed_at       timestamptz,
  published_at      timestamptz,
  view_count        integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index video_answers_published_idx on public.video_answers (published_at desc) where status = 'published';
create index video_answers_mentor_idx    on public.video_answers (mentor_id, status);
create index video_answers_question_idx  on public.video_answers (question_id);
create index video_answers_queue_idx     on public.video_answers (submitted_at) where status in ('submitted', 'under_review');

create or replace function private.has_published_video(question uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.video_answers v where v.question_id = question and v.status = 'published');
$$;

create trigger video_answers_set_updated_at
  before update on public.video_answers
  for each row execute function private.set_updated_at();

create or replace function private.guard_video_write()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  assignment uuid;
begin
  if not private.is_api_request() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    select a.id into assignment
    from public.question_assignments a
    where a.question_id = new.question_id and a.mentor_id = auth.uid() and a.status = 'accepted';
    if assignment is null then
      raise exception 'Accept this question before recording an answer.' using errcode = '42501';
    end if;

    new.mentor_id := auth.uid();
    new.assignment_id := assignment;
    new.status := 'draft';
    new.review_note := null;
    new.submitted_at := null;
    new.reviewed_by := null;
    new.reviewed_at := null;
    new.published_at := null;
    new.view_count := 0;
    new.created_at := now();
    return new;
  end if;

  new.id := old.id;
  new.question_id := old.question_id;
  new.mentor_id := old.mentor_id;
  new.assignment_id := old.assignment_id;
  new.view_count := old.view_count;
  new.created_at := old.created_at;

  if private.is_admin() then
    new.submitted_at := old.submitted_at;
    if new.status is distinct from old.status then
      if not ((old.status = 'submitted'    and new.status in ('under_review', 'rejected'))
           or (old.status = 'under_review' and new.status in ('approved', 'rejected'))
           or (old.status = 'approved'     and new.status in ('published', 'rejected'))) then
        raise exception 'A video can''t move from % to %.', old.status, new.status using errcode = '23514';
      end if;
      if new.status in ('approved', 'rejected') then
        new.reviewed_by := auth.uid();
        new.reviewed_at := now();
      end if;
      if new.status = 'rejected' and coalesce(trim(new.review_note), '') = '' then
        raise exception 'Tell the mentor what to change.' using errcode = '23514';
      end if;
      if new.status = 'published' then
        new.published_at := now();
        new.review_note := null;   -- published rows are public; feedback stays in the audit log
      end if;
    else
      new.reviewed_by := old.reviewed_by;
      new.reviewed_at := old.reviewed_at;
      new.published_at := old.published_at;
    end if;
    return new;
  end if;

  -- The mentor who owns the video.
  new.review_note := old.review_note;
  new.submitted_at := old.submitted_at;
  new.reviewed_by := old.reviewed_by;
  new.reviewed_at := old.reviewed_at;
  new.published_at := old.published_at;

  if old.status not in ('draft', 'rejected') then
    raise exception 'This video is with the review team and can''t be changed.' using errcode = '42501';
  end if;

  if new.status is distinct from old.status then
    if new.status = 'submitted' then
      if new.video_url is null then
        raise exception 'Add the video link before submitting.' using errcode = '23514';
      end if;
      new.submitted_at := now();
    elsif not (old.status = 'rejected' and new.status = 'draft') then
      raise exception 'Only admins can review or publish videos.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

create trigger video_answers_a_guard
  before insert or update on public.video_answers
  for each row execute function private.guard_video_write();

create or replace function private.sync_video()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  q public.questions;
begin
  select * into q from public.questions where id = new.question_id;

  if tg_op = 'INSERT' then
    if q.status = 'accepted' then
      update public.questions set status = 'in_progress' where id = q.id;
    end if;
    return null;
  end if;

  if new.status is not distinct from old.status then
    return null;
  end if;

  if q.status not in ('published', 'closed') then
    update public.questions
    set status = case new.status
                   when 'submitted'    then 'answer_submitted'
                   when 'under_review' then 'admin_review'
                   when 'rejected'     then 'in_progress'
                   when 'draft'        then 'in_progress'
                   when 'approved'     then 'admin_review'
                   when 'published'    then 'published'
                 end::public.question_status
    where id = q.id;
  end if;

  if new.status = 'published' then
    update public.questions set is_public = true where id = q.id;
    update public.question_assignments set status = 'completed' where id = new.assignment_id and status = 'accepted';
    perform private.notify(new.mentor_id, 'video_published', 'Your answer is live: ' || q.code, new.title, q.id);
  elsif new.status = 'rejected' then
    perform private.notify(new.mentor_id, 'video_rejected', 'Changes requested: ' || q.code, new.review_note, q.id);
  elsif new.status = 'approved' then
    perform private.notify(new.mentor_id, 'video_approved', 'Video approved: ' || q.code, new.title, q.id);
  end if;

  if new.status in ('under_review', 'approved', 'rejected', 'published') then
    perform private.audit('video.' || new.status::text, 'video_answer', new.id,
                          jsonb_build_object('question', q.code, 'feedback', new.review_note));
  end if;
  return null;
end;
$$;

create trigger video_answers_sync
  after insert or update of status on public.video_answers
  for each row execute function private.sync_video();

-- -----------------------------------------------------------------------------
-- Roles: the only way to change one
-- -----------------------------------------------------------------------------

-- Admins can make members, moderators and mentors. Only super admins can grant
-- or remove admin rights. Nobody changes their own role. From the SQL editor
-- (no user JWT) it always works, which is how the first super admin is made:
--   select public.set_user_role('<user id>', 'super_admin');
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
-- Mentor applications ("Become a mentor"), approved by admins
-- -----------------------------------------------------------------------------

create table public.mentor_applications (
  id              uuid primary key default gen_random_uuid(),
  applicant_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title           text not null check (char_length(title) between 2 and 80),
  qualifications  text not null check (char_length(qualifications) between 10 and 300),
  statement       text not null check (char_length(statement) between 100 and 2000),
  links           text[] not null default '{}' check (cardinality(links) <= 5),
  category_ids    uuid[] not null default '{}' check (cardinality(category_ids) between 1 and 3),
  status          public.application_status not null default 'pending',
  review_note     text check (char_length(review_note) <= 1000),
  reviewed_by     uuid references public.profiles (id) on delete set null,
  reviewed_at     timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create unique index mentor_applications_one_pending
  on public.mentor_applications (applicant_id) where status = 'pending';

create trigger mentor_applications_set_updated_at
  before update on public.mentor_applications
  for each row execute function private.set_updated_at();

create or replace function private.guard_application_insert()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if private.is_api_request() then
    new.applicant_id := auth.uid();
    new.status := 'pending';
    new.review_note := null;
    new.reviewed_by := null;
    new.reviewed_at := null;
    new.created_at := now();
  end if;
  return new;
end;
$$;

create trigger mentor_applications_a_guard
  before insert on public.mentor_applications
  for each row execute function private.guard_application_insert();

create or replace function public.review_mentor_application(application_id uuid, approve boolean, note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  app public.mentor_applications;
  base_slug text;
begin
  if not (private.is_admin() or private.is_backend()) then
    raise exception 'Only administrators can review applications.' using errcode = '42501';
  end if;

  select * into app from public.mentor_applications where id = application_id for update;
  if not found then
    raise exception 'Application not found.' using errcode = 'P0002';
  end if;
  if app.status <> 'pending' then
    raise exception 'This application has already been reviewed.' using errcode = '23514';
  end if;

  update public.mentor_applications
  set status = case when approve then 'approved'::public.application_status else 'rejected'::public.application_status end,
      review_note = note,
      reviewed_by = auth.uid(),
      reviewed_at = now()
  where id = application_id;

  if approve then
    update public.profiles set role = 'mentor' where id = app.applicant_id and role = 'member';

    base_slug := coalesce(nullif(private.slugify((select p.display_name from public.profiles p where p.id = app.applicant_id)), ''), 'mentor');
    insert into public.mentor_profiles (profile_id, slug, title, qualifications)
    values (app.applicant_id,
            left(base_slug, 60) || '-' || left(replace(app.applicant_id::text, '-', ''), 4),
            app.title,
            app.qualifications)
    on conflict (profile_id) do update
      set title = excluded.title, qualifications = excluded.qualifications, is_listed = true;

    insert into public.mentor_categories (mentor_id, category_id)
    select app.applicant_id, c.id from public.categories c where c.id = any (app.category_ids)
    on conflict do nothing;
  end if;

  perform private.notify(app.applicant_id, 'mentor_application',
                         case when approve then 'Welcome aboard: you''re now a mentor'
                              else 'Your mentor application was not approved' end,
                         coalesce(note, ''));
  perform private.audit(case when approve then 'mentor_application.approved' else 'mentor_application.rejected' end,
                        'mentor_application', application_id, jsonb_build_object('note', note));
end;
$$;

-- -----------------------------------------------------------------------------
-- Reports (moderation inbox)
-- -----------------------------------------------------------------------------

create table public.reports (
  id           uuid primary key default gen_random_uuid(),
  reporter_id  uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  target_type  public.report_target not null,
  target_id    uuid not null,
  reason       public.report_reason not null,
  details      text check (char_length(details) <= 1000),
  status       public.report_status not null default 'open',
  resolved_by  uuid references public.profiles (id) on delete set null,
  resolved_at  timestamptz,
  created_at   timestamptz not null default now(),
  unique (reporter_id, target_type, target_id)
);

create index reports_open_idx on public.reports (created_at) where status = 'open';

create or replace function private.guard_report_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not private.is_api_request() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.reporter_id := auth.uid();
    new.status := 'open';
    new.resolved_by := null;
    new.resolved_at := null;
    new.created_at := now();
    if (select count(*) from public.reports r
        where r.reporter_id = auth.uid() and r.created_at > now() - interval '1 hour') >= 20 then
      raise exception 'Too many reports in the last hour. Try again later.' using errcode = 'P0001';
    end if;
  else
    new.id := old.id;
    new.reporter_id := old.reporter_id;
    new.target_type := old.target_type;
    new.target_id := old.target_id;
    new.created_at := old.created_at;
    if new.status is distinct from old.status then
      new.resolved_by := auth.uid();
      new.resolved_at := case when new.status = 'open' then null else now() end;
    end if;
  end if;
  return new;
end;
$$;

create trigger reports_a_guard
  before insert or update on public.reports
  for each row execute function private.guard_report_write();

-- -----------------------------------------------------------------------------
-- Display content. Discussions become real threads in the community phase;
-- live sessions get registration in the live-sessions phase. Until then the
-- team manages these rows from the dashboard (service role).
-- -----------------------------------------------------------------------------

create table public.discussions (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique,
  title             text not null check (char_length(title) between 10 and 150),
  category_id       uuid not null references public.categories (id),
  reply_count       integer not null default 0,
  mentor_joined     boolean not null default false,
  -- [{ "name": "...", "tone": "violet" }], replaced by real posts later
  participants      jsonb not null default '[]',
  last_activity_at  timestamptz not null default now()
);

create table public.live_sessions (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique,
  title             text not null check (char_length(title) between 5 and 120),
  host_id           uuid not null references public.mentor_profiles (profile_id) on delete cascade,
  category_id       uuid not null references public.categories (id),
  tone              public.tone not null default 'violet',
  starts_at         timestamptz not null,
  duration_minutes  smallint not null check (duration_minutes between 15 and 240)
);

create index live_sessions_starts_idx on public.live_sessions (starts_at);

create table public.testimonials (
  id            uuid primary key default gen_random_uuid(),
  quote         text not null check (char_length(quote) between 10 and 300),
  name          text not null check (char_length(name) between 2 and 60),
  detail        text not null default '' check (char_length(detail) <= 80),
  tone          public.tone not null default 'violet',
  sort_order    smallint not null default 0,
  is_published  boolean not null default false
);

-- -----------------------------------------------------------------------------
-- Read views (security_invoker: the caller's grants and RLS apply underneath)
-- -----------------------------------------------------------------------------

create view public.category_directory
with (security_invoker = on)
as
select
  c.id,
  c.slug,
  c.letter,
  c.name,
  c.short_name,
  c.description,
  c.icon,
  c.tone,
  c.sort_order,
  coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'slug', s.slug, 'name', s.name) order by s.sort_order)
            from public.subcategories s where s.category_id = c.id), '[]') as subtopics,
  (select count(*) from public.mentor_categories mc where mc.category_id = c.id)::int as mentor_count,
  (select count(*) from public.questions q where q.category_id = c.id and q.is_public and not q.is_hidden)::int as question_count
from public.categories c;

create view public.mentor_directory
with (security_invoker = on)
as
select
  m.profile_id  as id,
  m.slug,
  p.display_name as name,
  p.tone,
  p.avatar_url,
  m.title,
  m.intro,
  m.qualifications,
  m.expertise,
  m.verified,
  coalesce((select array_agg(c.slug order by c.sort_order)
            from public.mentor_categories mc
            join public.categories c on c.id = mc.category_id
            where mc.mentor_id = m.profile_id), '{}') as category_slugs,
  (select count(*) from public.video_answers v
   where v.mentor_id = m.profile_id and v.status = 'published')::int as published_videos,
  m.created_at
from public.mentor_profiles m
join public.profiles p on p.id = m.profile_id
where m.is_listed and p.role = 'mentor';

-- Never exposes the real asker of an anonymous question.
create view public.question_feed
with (security_invoker = on)
as
select
  q.id,
  q.code,
  q.slug,
  q.title,
  left(q.body, 220)   as excerpt,
  c.slug              as category_slug,
  c.short_name        as category_name,
  s.name              as subtopic,
  q.status,
  q.is_anonymous,
  asker.display_name  as asked_by,
  lead.display_name   as mentor_name,
  q.view_count,
  q.search,
  q.created_at        as asked_at,
  q.status_changed_at
from public.questions q
join public.categories c on c.id = q.category_id
join public.subcategories s on s.id = q.subcategory_id
left join public.profiles asker on asker.id = q.public_author_id
left join public.profiles lead on lead.id = q.lead_mentor_id;

-- The signed-in member's own questions, anonymous ones included.
create view public.my_questions
with (security_invoker = on)
as
select
  q.id,
  q.code,
  q.slug,
  q.title,
  q.status,
  q.is_anonymous,
  q.category_id,
  q.subcategory_id,
  q.preferred_mentor_id,
  q.created_at,
  q.status_changed_at
from public.questions q
where private.is_question_author(q.id);
