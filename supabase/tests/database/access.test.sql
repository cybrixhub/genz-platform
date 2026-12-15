-- =============================================================================
-- Ask GenZ · Access and workflow tests (pgTAP)
-- Run with:  npm run db:test
-- Everything happens in one transaction and is rolled back.
-- =============================================================================

begin;
create extension if not exists pgtap with schema extensions;

select plan(115);

-- -----------------------------------------------------------------------------
-- Helpers and fixtures (as postgres, with no user JWT = trusted backend)
-- -----------------------------------------------------------------------------

create function pg_temp.login(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('role', 'authenticated', 'sub', uid)::text, true);
$$;
create function pg_temp.guest() returns void language sql as $$
  select set_config('request.jwt.claims', '{"role":"anon"}', true);
$$;
create function pg_temp.backend() returns void language sql as $$
  select set_config('request.jwt.claims', '', true);
$$;

create temp table ids (k text primary key, v uuid);
grant select on ids to public;

insert into ids values
  ('mira',  'c0000000-0000-4000-8000-000000000001'),   -- member
  ('nico',  'c0000000-0000-4000-8000-000000000002'),   -- member
  ('fay',   'c0000000-0000-4000-8000-000000000003'),   -- not onboarded
  ('tara',  'c0000000-0000-4000-8000-000000000004'),   -- mentor A
  ('bo',    'c0000000-0000-4000-8000-000000000005'),   -- mentor B
  ('ada',   'c0000000-0000-4000-8000-000000000006'),   -- admin
  ('mo',    'c0000000-0000-4000-8000-000000000007'),   -- moderator
  ('sam',   'c0000000-0000-4000-8000-000000000008');   -- super admin

insert into ids
select 'faith', id from public.categories where slug = 'religion-faith-spirituality';
insert into ids
select 'doubts', s.id from public.subcategories s join public.categories c on c.id = s.category_id
where c.slug = 'religion-faith-spirituality' and s.name = 'Religious Doubts';
insert into ids
select 'freelancing', s.id from public.subcategories s join public.categories c on c.id = s.category_id
where c.slug = 'education-career' and s.name = 'Freelancing';

insert into auth.users (id, email, raw_user_meta_data) values
  ('c0000000-0000-4000-8000-000000000001', 'mira@test.invalid', '{"display_name":"Mira Member"}'),
  ('c0000000-0000-4000-8000-000000000002', 'nico@test.invalid', '{"display_name":"Nico Other"}'),
  ('c0000000-0000-4000-8000-000000000003', 'fay@test.invalid',  '{"display_name":"Fay Fresh"}'),
  ('c0000000-0000-4000-8000-000000000004', 'tara@test.invalid', '{"display_name":"Tara Mentor"}'),
  ('c0000000-0000-4000-8000-000000000005', 'bo@test.invalid',   '{"display_name":"Bo Mentor"}'),
  ('c0000000-0000-4000-8000-000000000006', 'ada@test.invalid',  '{"display_name":"Ada Admin"}'),
  ('c0000000-0000-4000-8000-000000000007', 'mo@test.invalid',   '{"display_name":"Mo Moderator"}'),
  ('c0000000-0000-4000-8000-000000000008', 'sam@test.invalid',  '{"display_name":"Sam Super"}');

insert into public.account_private (user_id, birth_year)
select v, 1995 from ids where k in ('mira', 'nico', 'tara', 'bo', 'ada', 'mo', 'sam');

update public.profiles p set handle = i.k || '_test', onboarded_at = now()
from ids i where p.id = i.v and i.k in ('mira', 'nico', 'tara', 'bo', 'ada', 'mo', 'sam');

select pg_temp.backend();
select public.set_user_role(v, 'mentor')      from ids where k in ('tara', 'bo');
select public.set_user_role(v, 'admin')       from ids where k = 'ada';
select public.set_user_role(v, 'moderator')   from ids where k = 'mo';
select public.set_user_role(v, 'super_admin') from ids where k = 'sam';

insert into public.mentor_profiles (profile_id, slug, title)
select v, k || '-mentor', 'Test mentor' from ids where k in ('tara', 'bo');

select is(
  (select display_name from public.profiles where id = (select v from ids where k = 'fay')),
  'Fay Fresh',
  'A profile is created for every new auth user'
);

select is((select count(*)::int from public.categories), 8, 'The 8 categories from the requirements ship with the schema');
select is((select count(*)::int from public.subcategories), 90, 'All 90 subcategories ship with the schema');

select is(
  (select role::text from public.profiles where id = (select v from ids where k = 'sam')),
  'super_admin',
  'The SQL editor (no user JWT) can bootstrap the first super admin'
);

-- -----------------------------------------------------------------------------
-- Guests
-- -----------------------------------------------------------------------------

set local role anon;
select pg_temp.guest();

select is((select count(*)::int from public.category_directory), 8, 'Guests can browse categories');

select throws_ok(
  $$ insert into public.questions (category_id, subcategory_id, title)
     values ((select v from ids where k = 'faith'), (select v from ids where k = 'doubts'), 'Can guests post questions here?') $$,
  '42501', null, 'Guests cannot ask questions'
);

select throws_ok($$ select * from public.account_private $$, '42501', null, 'Guests cannot read private account data');

select throws_ok($$ select author_id from public.questions $$, '42501', null, 'Nobody can read the real asker column');

-- -----------------------------------------------------------------------------
-- Members: roles, onboarding, age
-- -----------------------------------------------------------------------------

set local role authenticated;
select pg_temp.login('c0000000-0000-4000-8000-000000000001');

select throws_ok(
  $$ update public.profiles set role = 'admin' where id = (select v from ids where k = 'mira') $$,
  '42501', null, 'Members cannot change their own role'
);

select throws_ok(
  $$ select public.set_user_role((select v from ids where k = 'nico'), 'moderator') $$,
  '42501', null, 'Members cannot change anyone''s role'
);

select pg_temp.login('c0000000-0000-4000-8000-000000000003');

select throws_ok(
  $$ update public.profiles set handle = 'fay', onboarded_at = now() where id = (select v from ids where k = 'fay') $$,
  '23514', null, 'Onboarding needs a confirmed age first'
);

select throws_ok(
  format('insert into public.account_private (birth_year) values (%s)', extract(year from current_date)::int - 14),
  '23514', null, 'Users under 16 are refused'
);

select throws_ok(
  $$ insert into public.questions (category_id, subcategory_id, title)
     values ((select v from ids where k = 'faith'), (select v from ids where k = 'doubts'), 'Can I ask before finishing onboarding?') $$,
  '42501', null, 'Users who have not onboarded cannot ask'
);

-- -----------------------------------------------------------------------------
-- Asking (anonymously)
-- -----------------------------------------------------------------------------

select pg_temp.login('c0000000-0000-4000-8000-000000000001');

select lives_ok(
  $$ insert into public.questions (category_id, subcategory_id, title, body, is_anonymous)
     values ((select v from ids where k = 'faith'), (select v from ids where k = 'doubts'),
             'Is it wrong to question what I was taught?', 'I don''t want my family to know I asked.', true) $$,
  'Onboarded members can ask, anonymously'
);

reset role;
insert into ids select 'q1', id from public.questions where title = 'Is it wrong to question what I was taught?';
set local role authenticated;

select ok(
  (select code ~ '^AG-[0-9]{5}$' from public.questions where id = (select v from ids where k = 'q1')),
  'Every question gets a unique AG- code'
);

select is(
  (select status::text || '/' || is_public from public.questions where id = (select v from ids where k = 'q1')),
  'submitted/false',
  'New questions start submitted and private'
);

select throws_ok(
  $$ insert into public.questions (category_id, subcategory_id, title)
     values ((select v from ids where k = 'faith'), (select v from ids where k = 'freelancing'), 'Freelancing filed under faith?') $$,
  '23514', null, 'The subcategory must belong to the chosen category'
);

select throws_ok(
  $$ insert into public.questions (category_id, subcategory_id, title, status)
     values ((select v from ids where k = 'faith'), (select v from ids where k = 'doubts'), 'Can I publish my own question?', 'published') $$,
  '42501', null, 'Askers cannot set workflow fields'
);

select is((select count(*)::int from public.my_questions), 1, 'Askers see their own anonymous question');

select is(
  (select asked_by from public.question_feed where id = (select v from ids where k = 'q1')),
  null,
  'The feed never names an anonymous asker'
);

select throws_ok(
  $$ update public.questions set status = 'published' where id = (select v from ids where k = 'q1') $$,
  '42501', null, 'Askers cannot move their own question through the workflow'
);

select pg_temp.login('c0000000-0000-4000-8000-000000000002');
select is(
  (select count(*)::int from public.questions where id = (select v from ids where k = 'q1')),
  0,
  'Other members cannot see a question before review'
);

-- Nico's question will be assigned only to mentor B.
select lives_ok(
  $$ insert into public.questions (category_id, subcategory_id, title)
     values ((select v from ids where k = 'faith'), (select v from ids where k = 'doubts'), 'How do I talk to my parents about doubt?') $$,
  'A second member asks'
);

reset role;
insert into ids select 'q2', id from public.questions where title = 'How do I talk to my parents about doubt?';
set local role authenticated;

-- -----------------------------------------------------------------------------
-- Moderators
-- -----------------------------------------------------------------------------

select pg_temp.login('c0000000-0000-4000-8000-000000000007');

select is((select count(*)::int from public.questions where id = (select v from ids where k = 'q1')), 1,
          'Moderators see questions under review');

select throws_ok(
  $$ insert into public.question_assignments (question_id, mentor_id)
     values ((select v from ids where k = 'q1'), (select v from ids where k = 'tara')) $$,
  '42501', null, 'Moderators cannot assign mentors'
);

-- -----------------------------------------------------------------------------
-- Admins: review and assignment
-- -----------------------------------------------------------------------------

select pg_temp.login('c0000000-0000-4000-8000-000000000006');

select throws_ok(
  $$ select public.set_user_role((select v from ids where k = 'nico'), 'admin') $$,
  '42501', null, 'Admins cannot grant admin rights'
);

select throws_ok(
  $$ select public.set_user_role((select v from ids where k = 'ada'), 'member') $$,
  '42501', null, 'Nobody changes their own role'
);

select lives_ok(
  $$ update public.questions set status = 'under_review', is_public = true, priority = 'urgent'
     where id = (select v from ids where k = 'q1') $$,
  'Admins review questions and make them public'
);

select throws_ok(
  $$ update public.questions set status = 'published' where id = (select v from ids where k = 'q1') $$,
  '23514', null, 'A question cannot be published without a published video'
);

select throws_ok(
  $$ insert into public.question_assignments (question_id, mentor_id)
     values ((select v from ids where k = 'q1'), (select v from ids where k = 'nico')) $$,
  '23514', null, 'Only mentors can be assigned'
);

select lives_ok(
  $$ insert into public.question_assignments (question_id, mentor_id, due_at, admin_note)
     values ((select v from ids where k = 'q1'), (select v from ids where k = 'tara'), now() + interval '3 days', 'Please keep it gentle.'),
            ((select v from ids where k = 'q1'), (select v from ids where k = 'bo'),   now() + interval '3 days', null),
            ((select v from ids where k = 'q2'), (select v from ids where k = 'bo'),   now() + interval '3 days', 'Only for Bo.') $$,
  'Admins assign one or more mentors'
);

select is((select status::text from public.questions where id = (select v from ids where k = 'q1')), 'assigned',
          'Assignment moves the question to assigned');

select pg_temp.login('c0000000-0000-4000-8000-000000000001');

select throws_ok(
  $$ update public.questions set title = 'Rewriting it after assignment' where id = (select v from ids where k = 'q1') $$,
  '23514', null, 'Askers cannot edit a question once a mentor is assigned'
);

-- -----------------------------------------------------------------------------
-- Mentor isolation
-- -----------------------------------------------------------------------------

select pg_temp.login('c0000000-0000-4000-8000-000000000004');   -- Tara

select is((select count(*)::int from public.question_assignments), 1, 'Mentors see only their own assignments');

select is((select count(*)::int from public.question_assignments where admin_note = 'Only for Bo.'), 0,
          'Mentors never see notes on other mentors'' assignments');

select is((select count(*)::int from public.questions where id = (select v from ids where k = 'q1')), 1,
          'Mentors see questions assigned to them');

select is((select count(*)::int from public.questions where id = (select v from ids where k = 'q2')), 0,
          'Mentors cannot see private questions assigned to someone else');

select throws_ok(
  $$ insert into public.video_answers (question_id, title) values ((select v from ids where k = 'q2'), 'Not my question') $$,
  '42501', null, 'Mentors cannot answer questions assigned to someone else'
);

select throws_ok(
  $$ insert into public.video_answers (question_id, title) values ((select v from ids where k = 'q1'), 'Too early') $$,
  '42501', null, 'Mentors must accept before recording'
);

update public.question_assignments set status = 'declined' where mentor_id = (select v from ids where k = 'bo');

select is((select count(*)::int from public.notifications where kind = 'assignment_new'), 1,
          'Mentors receive a notification for their own new assignment only');

select lives_ok(
  $$ update public.question_assignments set status = 'accepted' where question_id = (select v from ids where k = 'q1') $$,
  'Mentors accept their assignment'
);

select is((select status::text from public.questions where id = (select v from ids where k = 'q1')), 'accepted',
          'Accepting moves the question to accepted');

select throws_ok(
  $$ update public.question_assignments set due_at = now() + interval '30 days', status = 'pending'
     where question_id = (select v from ids where k = 'q1') $$,
  '23514', null, 'Mentors cannot reopen or extend their own assignment'
);

-- Bo declines his assignment on q1 (and the update Tara ran on Bo's rows above changed nothing).
select pg_temp.login('c0000000-0000-4000-8000-000000000005');

select is(
  (select string_agg(status::text, ',' order by status) from public.question_assignments),
  'pending,pending',
  'Another mentor cannot change your assignments'
);

select lives_ok(
  $$ update public.question_assignments set status = 'declined', decline_reason = 'Outside my expertise.'
     where question_id = (select v from ids where k = 'q1') $$,
  'Mentors can decline'
);

-- -----------------------------------------------------------------------------
-- Video workflow
-- -----------------------------------------------------------------------------

select pg_temp.login('c0000000-0000-4000-8000-000000000004');   -- Tara

select lives_ok(
  $$ insert into public.video_answers (question_id, title, description)
     values ((select v from ids where k = 'q1'), 'Questioning is part of faith', 'Draft') $$,
  'Mentors start a video draft'
);

select is((select status::text from public.questions where id = (select v from ids where k = 'q1')), 'in_progress',
          'A draft moves the question to in progress');

select throws_ok(
  $$ update public.video_answers set status = 'published' where question_id = (select v from ids where k = 'q1') $$,
  '42501', null, 'Mentors cannot publish their own video'
);

select throws_ok(
  $$ update public.video_answers set status = 'submitted' where question_id = (select v from ids where k = 'q1') $$,
  '23514', null, 'A video needs its link before submitting'
);

select lives_ok(
  $$ update public.video_answers set status = 'submitted', video_url = 'https://www.youtube.com/watch?v=test'
     where question_id = (select v from ids where k = 'q1') $$,
  'Mentors submit their video'
);

select is((select status::text from public.questions where id = (select v from ids where k = 'q1')), 'answer_submitted',
          'Submitting moves the question to answer submitted');

select throws_ok(
  $$ update public.video_answers set title = 'Changed after submitting' where question_id = (select v from ids where k = 'q1') $$,
  '42501', null, 'Submitted videos are locked for the mentor'
);

select pg_temp.login('c0000000-0000-4000-8000-000000000005');   -- Bo
select is((select count(*)::int from public.video_answers where question_id = (select v from ids where k = 'q1')), 0,
          'Mentors cannot see other mentors'' unpublished videos');

select pg_temp.login('c0000000-0000-4000-8000-000000000006');   -- Ada

select lives_ok(
  $$ update public.video_answers set status = 'under_review' where question_id = (select v from ids where k = 'q1') $$,
  'Admins start reviewing'
);

select is((select status::text from public.questions where id = (select v from ids where k = 'q1')), 'admin_review',
          'Review moves the question to under admin review');

select throws_ok(
  $$ update public.video_answers set status = 'rejected' where question_id = (select v from ids where k = 'q1') $$,
  '23514', null, 'Rejecting needs feedback for the mentor'
);

select lives_ok(
  $$ update public.video_answers set status = 'rejected', review_note = 'Please add sources.'
     where question_id = (select v from ids where k = 'q1') $$,
  'Admins reject with feedback'
);

select pg_temp.login('c0000000-0000-4000-8000-000000000004');   -- Tara

select is((select body from public.notifications where kind = 'video_rejected'), 'Please add sources.',
          'The mentor is notified with the feedback');

select lives_ok(
  $$ update public.video_answers set status = 'submitted', description = 'With sources'
     where question_id = (select v from ids where k = 'q1') $$,
  'Mentors fix and resubmit'
);

select pg_temp.login('c0000000-0000-4000-8000-000000000006');   -- Ada

select lives_ok(
  $$ do $do$ begin
       update public.video_answers set status = 'under_review' where question_id = (select v from ids where k = 'q1');
       update public.video_answers set status = 'approved'     where question_id = (select v from ids where k = 'q1');
       update public.video_answers set status = 'published'    where question_id = (select v from ids where k = 'q1');
     end $do$ $$,
  'Admins approve and publish'
);

select is(
  (select status::text || '/' || is_public from public.questions where id = (select v from ids where k = 'q1')),
  'published/true',
  'Publishing the video publishes the question'
);

select ok(
  (select count(*) >= 8 from public.audit_log),
  'Staff actions are written to the audit log'
);

set local role anon;
select pg_temp.guest();

select is(
  (select count(*)::int from public.video_answers where question_id = (select v from ids where k = 'q1')),
  1,
  'Guests can watch published videos'
);

select is(
  (select coalesce(asked_by, 'anonymous') || ' / ' || mentor_name from public.question_feed where id = (select v from ids where k = 'q1')),
  'anonymous / Tara Mentor',
  'The public feed shows the mentor but not the anonymous asker'
);

select is(
  (select count(*)::int from public.video_answers where review_note is not null),
  0,
  'Review feedback is never public'
);

set local role authenticated;
select pg_temp.login('c0000000-0000-4000-8000-000000000001');   -- Mira

select is(
  (select string_agg(to_status::text, '>' order by id) from public.question_status_history
   where question_id = (select v from ids where k = 'q1')),
  'submitted>under_review>assigned>accepted>in_progress>answer_submitted>admin_review>in_progress>answer_submitted>admin_review>published',
  'Askers can track every status change'
);

select ok(
  (select count(*) >= 5 from public.notifications where question_id = (select v from ids where k = 'q1')),
  'Askers are notified as their question moves'
);

select pg_temp.login('c0000000-0000-4000-8000-000000000002');   -- Nico
select is((select count(*)::int from public.notifications where question_id = (select v from ids where k = 'q1')), 0,
          'Nobody reads another user''s notifications');
select is((select count(*)::int from public.audit_log), 0, 'Members cannot read the audit log');

-- -----------------------------------------------------------------------------
-- Moderation
-- -----------------------------------------------------------------------------

select lives_ok(
  $$ insert into public.reports (target_type, target_id, reason) values ('question', (select v from ids where k = 'q1'), 'spam') $$,
  'Members can report content'
);

select pg_temp.login('c0000000-0000-4000-8000-000000000001');   -- Mira
select is((select count(*)::int from public.reports), 0, 'Members cannot read other people''s reports');

select pg_temp.login('c0000000-0000-4000-8000-000000000007');   -- Mo

select is((select count(*)::int from public.reports), 1, 'Moderators read reports');

select lives_ok(
  $$ update public.questions set is_hidden = true, title = 'Moderator rewrite of the title' where id = (select v from ids where k = 'q1') $$,
  'Moderators can hide a question'
);

reset role;
select is(
  (select title || '/' || is_hidden from public.questions where id = (select v from ids where k = 'q1')),
  'Is it wrong to question what I was taught?/true',
  'Moderators can hide content but not rewrite it'
);

set local role anon;
select pg_temp.guest();
select is((select count(*)::int from public.question_feed where id = (select v from ids where k = 'q1')), 0,
          'Hidden questions disappear from the public feed');

-- -----------------------------------------------------------------------------
-- Conversations (asker ↔ assigned mentors ↔ admins)
-- q1: Mira's anonymous question. Tara answered it; Bo declined it.
-- -----------------------------------------------------------------------------

set local role authenticated;
select pg_temp.login('c0000000-0000-4000-8000-000000000006');   -- Ada (admin)

select lives_ok(
  $$ insert into public.question_messages (question_id, audience, body)
     values ((select v from ids where k = 'q1'), 'staff', 'Staff note: lovely answer, thank you.') $$,
  'Admins post staff-only notes'
);

select pg_temp.login('c0000000-0000-4000-8000-000000000004');   -- Tara

select lives_ok(
  $$ insert into public.question_messages (question_id, body)
     values ((select v from ids where k = 'q1'), 'Did the answer help? Ask me anything that is still unclear.') $$,
  'Assigned mentors message the asker'
);

select throws_ok(
  $$ insert into public.question_messages (question_id, sender_id, body)
     values ((select v from ids where k = 'q1'), (select v from ids where k = 'ada'), 'Pretending to be Ada') $$,
  '42501', null, 'Nobody can post as someone else'
);

select pg_temp.login('c0000000-0000-4000-8000-000000000001');   -- Mira (asker)

select lives_ok(
  $$ insert into public.question_messages (question_id, body)
     values ((select v from ids where k = 'q1'), 'It helped a lot, thank you!') $$,
  'Askers reply in their own conversation'
);

select throws_ok(
  $$ insert into public.question_messages (question_id, audience, body)
     values ((select v from ids where k = 'q1'), 'staff', 'Can I see the staff side?') $$,
  '42501', null, 'Askers cannot post staff-only notes'
);

select is(
  (select string_agg(sender_kind::text, ',' order by created_at, sender_kind)
   from public.question_messages where question_id = (select v from ids where k = 'q1')),
  'mentor,asker',
  'Askers never see staff-only notes'
);

select is(
  (select count(*)::int from public.notifications where kind = 'message' and question_id = (select v from ids where k = 'q1')),
  1,
  'Askers are notified of mentor messages, not of staff notes'
);

select pg_temp.login('c0000000-0000-4000-8000-000000000004');   -- Tara

select is((select count(*)::int from public.question_messages where question_id = (select v from ids where k = 'q1')), 3,
          'Assigned mentors see the whole conversation, staff notes included');

select is(
  (select coalesce(public_sender_id::text, 'hidden') from public.question_messages
   where question_id = (select v from ids where k = 'q1') and sender_kind = 'asker'),
  'hidden',
  'An anonymous asker stays anonymous inside the conversation'
);

select throws_ok($$ select sender_id from public.question_messages $$, '42501', null,
                 'Nobody can read the real sender column');

select is((select message_count from public.message_threads where question_id = (select v from ids where k = 'q1')), 3,
          'The inbox view counts the conversation');

select pg_temp.login('c0000000-0000-4000-8000-000000000005');   -- Bo (declined q1)

select is((select count(*)::int from public.question_messages where question_id = (select v from ids where k = 'q1')), 0,
          'Mentors who declined cannot read the conversation');

select throws_ok(
  $$ insert into public.question_messages (question_id, body) values ((select v from ids where k = 'q1'), 'Hello?') $$,
  '42501', null, 'Mentors who declined cannot post'
);

select lives_ok(
  $$ insert into public.question_messages (question_id, body)
     values ((select v from ids where k = 'q2'), 'Before I accept: are your parents religious too?') $$,
  'Assigned mentors can ask for clarification before accepting'
);

select pg_temp.login('c0000000-0000-4000-8000-000000000002');   -- Nico (asker of q2)

select is((select count(*)::int from public.question_messages where question_id = (select v from ids where k = 'q1')), 0,
          'Other members cannot read someone else''s conversation');

select throws_ok(
  $$ insert into public.question_messages (question_id, body) values ((select v from ids where k = 'q1'), 'Hi from outside') $$,
  '42501', null, 'Other members cannot post in someone else''s conversation'
);

select is(
  (select count(*)::int from public.notifications where kind = 'message' and question_id = (select v from ids where k = 'q2')),
  1,
  'Askers are notified when a mentor asks them something'
);

delete from public.question_messages where question_id = (select v from ids where k = 'q2');
select is((select count(*)::int from public.question_messages where question_id = (select v from ids where k = 'q2')), 1,
          'Only admins can delete messages');

-- q3: Mira asks under her name, posts, then makes the question anonymous.
select pg_temp.login('c0000000-0000-4000-8000-000000000001');   -- Mira

insert into public.questions (category_id, subcategory_id, title)
values ((select v from ids where k = 'faith'), (select v from ids where k = 'doubts'), 'Can I hide my name after asking?');
reset role;
insert into ids select 'q3', id from public.questions where title = 'Can I hide my name after asking?';
set local role authenticated;

insert into public.question_messages (question_id, body)
values ((select v from ids where k = 'q3'), 'One more detail about my question.');

select is(
  (select public_sender_id from public.question_messages where question_id = (select v from ids where k = 'q3')),
  (select v from ids where k = 'mira'),
  'A named asker is shown in their conversation'
);

update public.questions set is_anonymous = true where id = (select v from ids where k = 'q3');

select is(
  (select public_sender_id from public.question_messages where question_id = (select v from ids where k = 'q3')),
  null::uuid,
  'Turning a question anonymous hides the asker on earlier messages'
);

select is(
  (select public_changed_by from public.question_status_history where question_id = (select v from ids where k = 'q3')),
  null::uuid,
  'Turning a question anonymous hides the asker in the status history'
);

select pg_temp.login('c0000000-0000-4000-8000-000000000006');   -- Ada (admin)

select throws_ok($$ select changed_by from public.question_status_history $$, '42501', null,
                 'Staff cannot read the real account behind a status change');

select is(
  (select changed_by_kind::text || '/' || coalesce(public_changed_by::text, 'hidden') from public.question_status_history
   where question_id = (select v from ids where k = 'q1') order by id limit 1),
  'asker/hidden',
  'Staff see that the asker acted, not who the asker is'
);

select throws_ok(
  $$ update public.questions set is_anonymous = false where id = (select v from ids where k = 'q1') $$,
  '42501', null, 'Admins cannot switch off a question''s anonymity'
);

select is(
  (select public_changed_by from public.question_status_history
   where question_id = (select v from ids where k = 'q1') and changed_by_kind = 'staff' order by id limit 1),
  (select v from ids where k = 'ada'),
  'Staff actions still show who took them'
);

reset role;
select is(
  (select changed_by from public.question_status_history
   where question_id = (select v from ids where k = 'q1') order by id limit 1),
  (select v from ids where k = 'mira'),
  'The audit trail still records the real account'
);
set local role authenticated;

-- -----------------------------------------------------------------------------
-- Content management (admins only)
-- -----------------------------------------------------------------------------

select pg_temp.login('c0000000-0000-4000-8000-000000000001');   -- Mira

update public.site_blocks set title = 'Hacked headline' where key = 'home.hero';
select is((select title from public.site_blocks where key = 'home.hero'), 'Ask freely. Think deeply. Learn better.',
            'Members cannot edit site text');

select throws_ok(
  $$ insert into public.testimonials (quote, name, is_published) values ('I wrote my own review!', 'Mira', true) $$,
  '42501', null, 'Members cannot publish testimonials'
);

select pg_temp.login('c0000000-0000-4000-8000-000000000004');   -- Tara (mentor)

update public.categories set name = 'Tara''s Category' where slug = 'religion-faith-spirituality';
select is((select name from public.categories where slug = 'religion-faith-spirituality'), 'Religion, Faith & Spirituality',
          'Mentors cannot edit site content');

select pg_temp.login('c0000000-0000-4000-8000-000000000006');   -- Ada (admin)

select lives_ok(
  $$ update public.site_blocks set title = 'Ask anything. Seriously.' where key = 'home.hero' $$,
  'Admins edit site text'
);

select is(
  (select updated_by from public.site_blocks where key = 'home.hero'),
  (select v from ids where k = 'ada'),
  'Content edits record who made them'
);

select throws_ok(
  $$ update public.categories set slug = 'renamed' where slug = 'religion-faith-spirituality' $$,
  '42501', null, 'The eight category slugs are fixed'
);

select lives_ok(
  $$ insert into public.live_sessions (slug, title, host_id, category_id, starts_at, duration_minutes, is_published)
     values ('draft-session', 'Draft session', (select v from ids where k = 'tara'), (select v from ids where k = 'faith'),
             now() + interval '9 days', 60, false) $$,
  'Admins draft live sessions'
);

select ok(
  (select count(*) >= 2 from public.audit_log where action like 'content.%'),
  'Content changes are written to the audit log'
);

set local role anon;
select pg_temp.guest();

select is((select count(*)::int from public.live_sessions where slug = 'draft-session'), 0,
          'Draft content stays hidden from the public');
select is((select count(*)::int from public.site_blocks where key = 'home.announcement'), 0,
          'Switched-off site text stays hidden');
select is((select title from public.site_blocks where key = 'home.hero'), 'Ask anything. Seriously.',
          'Published site text is public');

-- -----------------------------------------------------------------------------
-- Super admin and role changes
-- -----------------------------------------------------------------------------

set local role authenticated;
select pg_temp.login('c0000000-0000-4000-8000-000000000008');   -- Sam

select lives_ok(
  $$ select public.set_user_role((select v from ids where k = 'bo'), 'member') $$,
  'Super admins change any role'
);

reset role;
select is(
  (select a.status::text || '/' || m.is_listed
   from public.question_assignments a
   join public.mentor_profiles m on m.profile_id = a.mentor_id
   where a.question_id = (select v from ids where k = 'q2')),
  'cancelled/false',
  'Removing a mentor unlists them and cancels their open assignments'
);

-- -----------------------------------------------------------------------------
-- Access token hook
-- -----------------------------------------------------------------------------

select is(
  public.custom_access_token_hook(
    '{"user_id":"c0000000-0000-4000-8000-000000000004","claims":{"sub":"c0000000-0000-4000-8000-000000000004"}}'
  ) -> 'claims' ->> 'user_role',
  'mentor',
  'The access token carries the current role'
);

select * from finish();
rollback;
