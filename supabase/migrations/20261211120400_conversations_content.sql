-- =============================================================================
-- Ask GenZ · Question conversations and admin content management
--
-- 1. question_messages: one thread per question between the asker, the
--    mentors assigned to it and admins. Staff-only notes ("staff" audience)
--    are never shown to the asker. An anonymous asker stays anonymous: the
--    real sender column is never granted to clients.
-- 2. Content management: admins (only) edit categories, subtopics,
--    discussions, live sessions, testimonials and the site's text blocks
--    from the admin panel. Every change is written to the audit log.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Conversations
-- -----------------------------------------------------------------------------

create type public.message_audience as enum ('everyone', 'staff');
create type public.message_sender   as enum ('asker', 'mentor', 'admin');

create table public.question_messages (
  id                uuid primary key default gen_random_uuid(),
  question_id       uuid not null references public.questions (id) on delete cascade,
  -- The real sender. Never granted to clients: use public_sender_id, which is
  -- null when the sender is an anonymous asker.
  sender_id         uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  sender_kind       public.message_sender not null,
  public_sender_id  uuid references public.profiles (id) on delete cascade,
  audience          public.message_audience not null default 'everyone',
  body              text not null check (char_length(btrim(body)) between 1 and 4000),
  created_at        timestamptz not null default now()
);

comment on column public.question_messages.audience is
  'everyone: the asker, assigned mentors and admins. staff: assigned mentors and admins only.';

create index question_messages_thread_idx on public.question_messages (question_id, created_at);

-- Clients always post as themselves. Runs as the caller (not security definer),
-- so is_api_request() sees the real client role; fires before b_prepare.
create or replace function private.stamp_message_sender()
returns trigger
language plpgsql
set search_path = ''
as $fn$
begin
  if private.is_api_request() then
    new.sender_id := auth.uid();
  end if;
  -- clock_timestamp: messages written in one transaction still keep their order.
  new.created_at := clock_timestamp();
  return new;
end;
$fn$;

create trigger question_messages_a_stamp
  before insert on public.question_messages
  for each row execute function private.stamp_message_sender();

-- Works out who is posting and enforces who may. Runs before RLS WITH CHECK.
create or replace function private.prepare_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  q            public.questions%rowtype;
  sender_role  public.user_role;
begin
  select * into q from public.questions where id = new.question_id;
  if not found then
    raise exception 'Question not found' using errcode = '23503';
  end if;

  select role into sender_role from public.profiles where id = new.sender_id;

  if new.sender_id = q.author_id then
    new.sender_kind := 'asker';
    if new.audience <> 'everyone' then
      raise exception 'Askers cannot post staff-only notes' using errcode = '42501';
    end if;
  elsif sender_role in ('admin', 'super_admin') then
    new.sender_kind := 'admin';
  elsif sender_role = 'mentor' and exists (
    select 1 from public.question_assignments a
    where a.question_id = q.id and a.mentor_id = new.sender_id
      and a.status in ('pending', 'accepted', 'completed')
  ) then
    new.sender_kind := 'mentor';
  else
    raise exception 'Only the asker, assigned mentors and admins can post here' using errcode = '42501';
  end if;

  if q.status = 'closed' and new.sender_kind <> 'admin' then
    raise exception 'This conversation is closed' using errcode = '23514';
  end if;

  new.public_sender_id := case
    when new.sender_kind = 'asker' and q.is_anonymous then null
    else new.sender_id
  end;
  return new;
end;
$$;

create trigger question_messages_b_prepare
  before insert on public.question_messages
  for each row execute function private.prepare_message();

-- Tell the other people in the thread. Admins watch the inbox instead.
create or replace function private.notify_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  q        record;
  heading  text;
  snippet  text := left(new.body, 140);
begin
  select id, code, author_id into q from public.questions where id = new.question_id;
  heading := 'New message on ' || q.code;

  if new.sender_kind <> 'asker' and new.audience = 'everyone' then
    perform private.notify(q.author_id, 'message', heading, snippet, q.id);
  end if;

  perform private.notify(a.mentor_id, 'message', heading, snippet, q.id)
  from public.question_assignments a
  where a.question_id = q.id
    and a.status in ('pending', 'accepted')
    and a.mentor_id <> new.sender_id;

  return null;
end;
$$;

create trigger question_messages_notify
  after insert on public.question_messages
  for each row execute function private.notify_message();

-- One row per conversation, for inboxes. security_invoker: each caller only
-- counts the messages and questions RLS lets them see.
create view public.message_threads
with (security_invoker = true)
as
select
  q.id            as question_id,
  q.code,
  q.title,
  q.status,
  q.priority,
  q.is_anonymous,
  count(*)::int   as message_count,
  max(m.created_at) as last_message_at,
  (array_agg(m.sender_kind order by m.created_at desc))[1] as last_sender_kind,
  (array_agg(left(m.body, 140) order by m.created_at desc))[1] as last_message
from public.question_messages m
join public.questions q on q.id = m.question_id
group by q.id;

-- -----------------------------------------------------------------------------
-- Anonymity holds for staff too
--
-- changed_by keeps the real account for the audit trail but is never granted to
-- clients. Staff read changed_by_kind (who acted, by role) and public_changed_by,
-- which is null when the actor is an anonymous asker.
-- -----------------------------------------------------------------------------

create type public.status_actor as enum ('asker', 'mentor', 'staff', 'system');

alter table public.question_status_history
  add column changed_by_kind   public.status_actor not null default 'system',
  add column public_changed_by uuid references public.profiles (id) on delete set null;

revoke select on public.question_status_history from authenticated;
grant select (id, question_id, from_status, to_status, changed_by_kind, public_changed_by, created_at)
  on public.question_status_history to authenticated;

-- Same workflow as before, plus the two client-safe columns.
create or replace function private.track_question_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  kind  public.status_actor;
begin
  if tg_op = 'UPDATE' and new.status is not distinct from old.status then
    return null;
  end if;

  -- Askers only ever submit or close. Any other step by the same person was taken
  -- as mentor or staff, and calling it 'asker' would give them away.
  kind := case
    when actor is null then 'system'
    when actor = new.author_id and (tg_op = 'INSERT' or new.status = 'closed') then 'asker'
    when private.is_moderator() then 'staff'
    else 'mentor'
  end;

  insert into public.question_status_history
    (question_id, from_status, to_status, changed_by, changed_by_kind, public_changed_by)
  values
    (new.id, case when tg_op = 'UPDATE' then old.status end, new.status, actor, kind,
     case when kind = 'asker' and new.is_anonymous then null else actor end);

  if tg_op = 'UPDATE' and new.author_id is distinct from actor then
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

-- Only the asker decides whether a question is anonymous. Otherwise an admin
-- could switch it off and read public_author_id.
-- Runs as the caller (not security definer) so is_api_request() sees the client role.
create or replace function private.keep_anonymity()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if private.is_api_request() and old.author_id is distinct from auth.uid() then
    raise exception 'Only the asker can change whether a question is anonymous.' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger questions_a_keep_anonymity
  before update on public.questions
  for each row
  when (new.is_anonymous is distinct from old.is_anonymous)
  execute function private.keep_anonymity();

-- A question can turn anonymous after its asker has already acted. Hide the
-- asker on those earlier messages and status changes too.
create or replace function private.hide_anonymous_asker()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.question_messages
  set public_sender_id = null
  where question_id = new.id and sender_kind = 'asker';

  update public.question_status_history
  set public_changed_by = null
  where question_id = new.id and changed_by_kind = 'asker';
  return null;
end;
$$;

create trigger questions_hide_anonymous_asker
  after update on public.questions
  for each row
  when (new.is_anonymous and not old.is_anonymous)
  execute function private.hide_anonymous_asker();

-- -----------------------------------------------------------------------------
-- Content management
-- -----------------------------------------------------------------------------

-- Editable text on the site. Blocks are defined here (the pages look them up by
-- key); admins edit their wording and switch them on or off.
create table public.site_blocks (
  id            uuid primary key default gen_random_uuid(),
  key           text not null unique check (key ~ '^[a-z]+(\.[a-z_]+)+$'),
  label         text not null,
  title         text not null default '' check (char_length(title) <= 120),
  body          text not null default '' check (char_length(body) <= 1000),
  cta_label     text check (cta_label is null or char_length(cta_label) between 2 and 40),
  cta_href      text check (cta_href is null or cta_href ~ '^(/|https://)'),
  is_published  boolean not null default false,
  updated_by    uuid references public.profiles (id) on delete set null,
  updated_at    timestamptz not null default now()
);

create trigger site_blocks_set_updated_at
  before update on public.site_blocks
  for each row execute function private.set_updated_at();

create or replace function private.stamp_editor()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if private.is_api_request() then
    new.updated_by := auth.uid();
  end if;
  return new;
end;
$$;

create trigger site_blocks_stamp_editor
  before update on public.site_blocks
  for each row execute function private.stamp_editor();

insert into public.site_blocks (key, label, title, body, cta_label, cta_href, is_published) values
  ('home.announcement', 'Homepage announcement bar',
   'Live this week: Ask an Atheism Expert', 'Bring your hardest questions. Free, open to everyone.',
   'See sessions', '/#live-sessions', false),
  ('home.hero', 'Homepage headline',
   'Ask freely. Think deeply. Learn better.',
   'Ask the questions you can''t ask anywhere else. Verified mentors answer with video, respectfully and without judgement.',
   'Ask a Question', '/questions/ask', true),
  ('about.mission', 'About page mission',
   'A safe place for difficult questions',
   'Ask GenZ connects young people with verified scholars and professionals who answer honestly, with evidence and respect.',
   null, null, true);

-- Discussions and live sessions can now be drafted before they go live.
alter table public.discussions   add column is_published boolean not null default true;
alter table public.live_sessions add column is_published boolean not null default true;

-- Every content change made from the app is audited.
-- Runs as the caller (not security definer) so is_api_request() sees the
-- client role; private.audit itself is security definer.
create or replace function private.audit_content()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  target uuid;
begin
  if not private.is_api_request() then
    return null;
  end if;
  if tg_op = 'DELETE' then
    target := old.id;
  else
    target := new.id;
  end if;
  perform private.audit('content.' || lower(tg_op), tg_table_name, target);
  return null;
end;
$$;

create trigger categories_audit    after insert or update or delete on public.categories        for each row execute function private.audit_content();
create trigger subcategories_audit after insert or update or delete on public.subcategories     for each row execute function private.audit_content();
create trigger discussions_audit   after insert or update or delete on public.discussions       for each row execute function private.audit_content();
create trigger live_sessions_audit after insert or update or delete on public.live_sessions     for each row execute function private.audit_content();
create trigger testimonials_audit  after insert or update or delete on public.testimonials      for each row execute function private.audit_content();
create trigger site_blocks_audit   after insert or update or delete on public.site_blocks       for each row execute function private.audit_content();
create trigger messages_audit      after delete on public.question_messages                     for each row execute function private.audit_content();

-- -----------------------------------------------------------------------------
-- Grants (new tables start with no client access, whatever the defaults)
-- -----------------------------------------------------------------------------

revoke all on public.question_messages, public.message_threads, public.site_blocks from anon, authenticated;
grant all on public.question_messages, public.message_threads, public.site_blocks to service_role;

grant select (id, question_id, sender_kind, public_sender_id, audience, body, created_at),
      insert (question_id, audience, body),
      delete
  on public.question_messages to authenticated;
grant select on public.message_threads to authenticated;

grant select on public.site_blocks to anon, authenticated;
grant update (title, body, cta_label, cta_href, is_published) on public.site_blocks to authenticated;

-- Category identity (slug, letter, icon) is fixed by the requirements; wording is editable.
grant update (name, short_name, description, tone, sort_order) on public.categories to authenticated;
grant insert (category_id, slug, name, sort_order), update (name, sort_order), delete
  on public.subcategories to authenticated;
grant insert, update, delete on public.discussions, public.live_sessions, public.testimonials to authenticated;

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------

alter table public.question_messages enable row level security;
alter table public.site_blocks       enable row level security;

create policy "Thread members read their conversation"
  on public.question_messages for select to authenticated
  using (
    (select private.is_admin())
    or private.is_assigned_mentor(question_id)
    or (audience = 'everyone' and private.is_question_author(question_id))
  );

create policy "Thread members post"
  on public.question_messages for insert to authenticated
  with check (
    (select private.is_admin())
    or private.is_assigned_mentor(question_id)
    or private.is_question_author(question_id)
  );

create policy "Admins remove messages"
  on public.question_messages for delete to authenticated
  using ((select private.is_admin()));

create policy "Published site blocks are public; admins see drafts"
  on public.site_blocks for select to anon, authenticated
  using (is_published or (select private.is_admin()));

create policy "Admins edit site blocks"
  on public.site_blocks for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Admins edit categories"
  on public.categories for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Admins add subcategories"
  on public.subcategories for insert to authenticated
  with check ((select private.is_admin()));
create policy "Admins edit subcategories"
  on public.subcategories for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins remove subcategories"
  on public.subcategories for delete to authenticated
  using ((select private.is_admin()));

drop policy "Discussions are public" on public.discussions;
drop policy "Live sessions are public" on public.live_sessions;
drop policy "Published testimonials are public" on public.testimonials;

create policy "Published discussions are public; admins see drafts"
  on public.discussions for select to anon, authenticated
  using (is_published or (select private.is_admin()));
create policy "Published live sessions are public; admins see drafts"
  on public.live_sessions for select to anon, authenticated
  using (is_published or (select private.is_admin()));
create policy "Published testimonials are public; admins see drafts"
  on public.testimonials for select to anon, authenticated
  using (is_published or (select private.is_admin()));

create policy "Admins add discussions"      on public.discussions   for insert to authenticated with check ((select private.is_admin()));
create policy "Admins edit discussions"     on public.discussions   for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins remove discussions"   on public.discussions   for delete to authenticated using ((select private.is_admin()));
create policy "Admins add live sessions"    on public.live_sessions for insert to authenticated with check ((select private.is_admin()));
create policy "Admins edit live sessions"   on public.live_sessions for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins remove live sessions" on public.live_sessions for delete to authenticated using ((select private.is_admin()));
create policy "Admins add testimonials"     on public.testimonials  for insert to authenticated with check ((select private.is_admin()));
create policy "Admins edit testimonials"    on public.testimonials  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins remove testimonials"  on public.testimonials  for delete to authenticated using ((select private.is_admin()));
