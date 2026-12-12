-- =============================================================================
-- Ask GenZ · Development seed data
-- ⚠️ Fictional people and content for development and previews only. It mirrors
-- the mock data the UI shows today (src/data/mock).
-- Seed accounts use the reserved .invalid domain and have no password, so they
-- can never receive email or sign in.
-- Categories and subcategories are NOT here: they are product content and ship
-- in the content migration.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Accounts (auth.users → profiles are created by trigger)
-- -----------------------------------------------------------------------------

create temporary table seed_people (
  id uuid, handle text, display_name text, tone public.tone, role public.user_role, birth_year smallint
);

insert into seed_people values
  -- Staff
  ('e0000000-0000-4000-8000-000000000001', 'superadmin', 'Seed Super Admin', 'ink',       'super_admin', 1986),
  ('e0000000-0000-4000-8000-000000000002', 'admin',      'Seed Admin',       'violet',    'admin',       1990),
  ('e0000000-0000-4000-8000-000000000003', 'moderator',  'Seed Moderator',   'cyan',      'moderator',   1995),
  -- Mentors
  ('a0000000-0000-4000-8000-000000000001', 'usman',   'Dr. Usman Farooq',    'violet',    'mentor', 1982),
  ('a0000000-0000-4000-8000-000000000002', 'mahnoor', 'Mahnoor Qureshi',     'cyan',      'mentor', 1990),
  ('a0000000-0000-4000-8000-000000000003', 'faisal',  'Prof. Faisal Rehman', 'amber',     'mentor', 1975),
  ('a0000000-0000-4000-8000-000000000004', 'zainab',  'Zainab Hussain',      'bubblegum', 'mentor', 1993),
  ('a0000000-0000-4000-8000-000000000005', 'kamran',  'Dr. Kamran Malik',    'violet',    'mentor', 1980),
  ('a0000000-0000-4000-8000-000000000006', 'hira',    'Hira Javed',          'amber',     'mentor', 1991),
  -- Askers
  ('b0000000-0000-4000-8000-000000000001', 'ali_r',    'Ali R.',    'amber',     'member', 2005),
  ('b0000000-0000-4000-8000-000000000002', 'sara_k',   'Sara K.',   'cyan',      'member', 2004),
  ('b0000000-0000-4000-8000-000000000003', 'hamza_t',  'Hamza T.',  'violet',    'member', 2003),
  ('b0000000-0000-4000-8000-000000000004', 'areeba_s', 'Areeba S.', 'bubblegum', 'member', 2006),
  ('b0000000-0000-4000-8000-000000000005', 'zoya',     'Zoya M.',   'cyan',      'member', 2007),
  ('b0000000-0000-4000-8000-000000000006', 'omar',     'Omar F.',   'violet',    'member', 2004);

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
select '00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated',
       handle || '@seed.askgenz.invalid', '', now(),
       '{"provider":"email","providers":["email"]}', jsonb_build_object('display_name', display_name),
       now() - interval '120 days', now(),
       '', '', '', ''
from seed_people;

update public.profiles p
set handle = replace(s.handle, '-', '_'),
    display_name = s.display_name,
    tone = s.tone,
    role = s.role,
    onboarded_at = now() - interval '100 days'
from seed_people s
where p.id = s.id;

insert into public.account_private (user_id, birth_year)
select id, birth_year from seed_people;

-- -----------------------------------------------------------------------------
-- Mentor profiles
-- -----------------------------------------------------------------------------

insert into public.mentor_profiles (profile_id, slug, title, intro, qualifications, expertise, verified) values
  ('a0000000-0000-4000-8000-000000000001', 'dr-usman-farooq', 'Philosopher of religion',
   'Takes doubts seriously and answers them with patience, evidence and respect.',
   'PhD, Philosophy of Religion · 12 yrs teaching', array['Existence of God', 'Faith and Reason', 'Religious Doubts'], true),
  ('a0000000-0000-4000-8000-000000000002', 'mahnoor-qureshi', 'Counselling psychologist',
   'Helps young people make sense of anxiety, overthinking and loneliness.',
   'MS Clinical Psychology · Licensed counsellor', array['Anxiety and Stress', 'Overthinking', 'Healthy Boundaries'], true),
  ('a0000000-0000-4000-8000-000000000003', 'prof-faisal-rehman', 'Political economist',
   'Explains capitalism, socialism and democracy without the shouting.',
   'Professor of Political Economy · Author', array['Capitalism', 'Socialism', 'Economic Challenges'], true),
  ('a0000000-0000-4000-8000-000000000004', 'zainab-hussain', 'AI ethics researcher',
   'Breaks down AI, algorithms and digital privacy for people who use them daily.',
   'MSc Computer Science · Tech policy researcher', array['Artificial Intelligence', 'Social Media Algorithms', 'Digital Privacy'], true),
  ('a0000000-0000-4000-8000-000000000005', 'dr-kamran-malik', 'Sociologist',
   'Studies family systems, cultural identity and how Pakistani society is changing.',
   'PhD Sociology · Youth & society researcher', array['Cultural Identity', 'Family Systems', 'National Identity'], true),
  ('a0000000-0000-4000-8000-000000000006', 'hira-javed', 'Founder & career coach',
   'Honest talk about freelancing, startups, money and choosing a path.',
   'Founder, 2 startups · Career coach', array['Freelancing', 'Entrepreneurship', 'Financial Literacy'], false);

insert into public.mentor_categories (mentor_id, category_id)
select m.id::uuid, c.id
from (values
  ('a0000000-0000-4000-8000-000000000001', 'religion-faith-spirituality'),
  ('a0000000-0000-4000-8000-000000000002', 'psychology-personal-development'),
  ('a0000000-0000-4000-8000-000000000002', 'relationships-lifestyle'),
  ('a0000000-0000-4000-8000-000000000003', 'ideologies-political-philosophy'),
  ('a0000000-0000-4000-8000-000000000003', 'pakistan-contemporary-issues'),
  ('a0000000-0000-4000-8000-000000000004', 'science-technology-modern-world'),
  ('a0000000-0000-4000-8000-000000000005', 'culture-society'),
  ('a0000000-0000-4000-8000-000000000005', 'pakistan-contemporary-issues'),
  ('a0000000-0000-4000-8000-000000000006', 'education-career')
) as m (id, category_slug)
join public.categories c on c.slug = m.category_slug;

-- -----------------------------------------------------------------------------
-- Questions, in every stage of the workflow.
-- Published ones start as "accepted" and are published below, after their
-- videos exist, so the status history reads the way the real flow would.
-- -----------------------------------------------------------------------------

create temporary table seed_questions (
  code text, title text, body text, category_slug text, subtopic text, author uuid, anonymous boolean,
  status public.question_status, final_status public.question_status, is_public boolean, lead uuid,
  views int, asked_ago interval
);

insert into seed_questions values
  ('AG-10401', 'What is capitalism, really, and why does everyone argue about it?',
   'Some say it lifted the world out of poverty, others say it is the problem. I want the basics first.',
   'ideologies-political-philosophy', 'Capitalism', 'b0000000-0000-4000-8000-000000000003', false,
   'accepted', 'published', true, 'a0000000-0000-4000-8000-000000000003', 9700, '9 days'),
  ('AG-10482', 'If God exists, why is there so much suffering in the world?',
   'I''ve been stuck on this for months. Every answer I find online is either angry or dismissive.',
   'religion-faith-spirituality', 'Existence of God', 'b0000000-0000-4000-8000-000000000005', true,
   'accepted', 'published', true, 'a0000000-0000-4000-8000-000000000001', 18400, '3 days'),
  ('AG-10517', 'Capitalism or socialism: which one actually works for a country like Pakistan?',
   'My friends argue about this every day. I want to understand both sides properly before I pick one.',
   'ideologies-political-philosophy', 'Capitalism', 'b0000000-0000-4000-8000-000000000001', false,
   'in_progress', 'in_progress', true, 'a0000000-0000-4000-8000-000000000003', 9200, '1 day'),
  ('AG-10533', 'How do I stop overthinking every single decision I make?',
   'Even small things like what to text back take me hours. It''s exhausting.',
   'psychology-personal-development', 'Overthinking', 'b0000000-0000-4000-8000-000000000006', true,
   'accepted', 'published', true, 'a0000000-0000-4000-8000-000000000002', 15800, '2 days'),
  ('AG-10541', 'Is it okay to have doubts about my religion, or does that make me a bad person?',
   'I can''t talk about this at home. I just want to know if questioning is allowed.',
   'religion-faith-spirituality', 'Religious Doubts', 'b0000000-0000-4000-8000-000000000005', true,
   'admin_review', 'admin_review', true, 'a0000000-0000-4000-8000-000000000001', 7600, '20 hours'),
  ('AG-10556', 'Will AI take my job before I even graduate?',
   'I''m studying software engineering and every week there''s a new tool that does what we''re learning.',
   'science-technology-modern-world', 'Future of Employment', 'b0000000-0000-4000-8000-000000000002', false,
   'accepted', 'published', true, 'a0000000-0000-4000-8000-000000000004', 12100, '4 days'),
  ('AG-10560', 'How do I set boundaries with my family without being disrespectful?',
   'I love them, but every decision about my life becomes a family meeting.',
   'relationships-lifestyle', 'Healthy Boundaries', 'b0000000-0000-4000-8000-000000000006', true,
   'assigned', 'assigned', true, null, 5400, '4 hours'),
  ('AG-10563', 'Freelancing or a 9-to-5 after university: which is smarter right now?',
   'Freelancers around me earn more than fresh graduates, but it feels unstable.',
   'education-career', 'Freelancing', 'b0000000-0000-4000-8000-000000000003', false,
   'accepted', 'accepted', true, 'a0000000-0000-4000-8000-000000000006', 4300, '6 hours'),
  ('AG-10571', 'Why do so many young Pakistanis feel politics has nothing to do with them?',
   'Most of my class says voting doesn''t matter. I''m not sure that''s true.',
   'pakistan-contemporary-issues', 'Political Awareness', 'b0000000-0000-4000-8000-000000000004', false,
   'under_review', 'under_review', true, null, 2900, '1 hour'),
  -- Just submitted: private to the asker and staff until reviewed.
  ('AG-10572', 'How do I explain to my parents that I want to study philosophy?',
   'They think it leads nowhere. I''d like to show them it does.',
   'education-career', 'Career Selection', 'b0000000-0000-4000-8000-000000000004', false,
   'submitted', 'submitted', false, null, 0, '20 minutes');

insert into public.questions
  (code, title, body, category_id, subcategory_id, author_id, is_anonymous, status, is_public,
   lead_mentor_id, view_count, created_at, status_changed_at)
select q.code, q.title, q.body, c.id, s.id, q.author, q.anonymous, q.status, q.is_public,
       q.lead, q.views, now() - q.asked_ago, now() - q.asked_ago
from seed_questions q
join public.categories c on c.slug = q.category_slug
join public.subcategories s on s.category_id = c.id and s.name = q.subtopic;

-- New questions continue after the seeded codes.
select setval('private.question_code_seq', 10600);

-- -----------------------------------------------------------------------------
-- Assignments
-- -----------------------------------------------------------------------------

insert into public.question_assignments (question_id, mentor_id, assigned_by, status, due_at, responded_at, created_at)
select q.id, a.mentor::uuid, 'e0000000-0000-4000-8000-000000000002', a.status::public.assignment_status,
       q.created_at + interval '5 days',
       case when a.status <> 'pending' then q.created_at + interval '2 hours' end,
       q.created_at + interval '1 hour'
from (values
  ('AG-10401', 'a0000000-0000-4000-8000-000000000003', 'completed'),
  ('AG-10482', 'a0000000-0000-4000-8000-000000000001', 'completed'),
  ('AG-10517', 'a0000000-0000-4000-8000-000000000003', 'accepted'),
  ('AG-10533', 'a0000000-0000-4000-8000-000000000002', 'completed'),
  ('AG-10541', 'a0000000-0000-4000-8000-000000000001', 'accepted'),
  ('AG-10556', 'a0000000-0000-4000-8000-000000000004', 'completed'),
  ('AG-10560', 'a0000000-0000-4000-8000-000000000002', 'pending'),
  ('AG-10563', 'a0000000-0000-4000-8000-000000000006', 'accepted'),
  -- Multi-mentor: Kamran was also asked about AG-10517 and declined.
  ('AG-10517', 'a0000000-0000-4000-8000-000000000005', 'declined')
) as a (code, mentor, status)
join public.questions q on q.code = a.code;

-- -----------------------------------------------------------------------------
-- Video answers
-- -----------------------------------------------------------------------------

insert into public.video_answers
  (question_id, mentor_id, assignment_id, title, description, video_url, duration_seconds, status,
   submitted_at, reviewed_by, reviewed_at, published_at, view_count)
select q.id, x.mentor_id, x.id, v.title, v.description, v.url, v.duration, v.status::public.video_status,
       case when v.status <> 'draft' then now() - v.published_ago - interval '1 day' end,
       case when v.status = 'published' then 'e0000000-0000-4000-8000-000000000002'::uuid end,
       case when v.status = 'published' then now() - v.published_ago - interval '2 hours' end,
       case when v.status = 'published' then now() - v.published_ago end,
       v.views
from (values
  ('AG-10482', 'If God exists, why suffering?', 'A careful look at the problem of evil and the main responses to it.',
   'https://www.youtube.com/watch?v=seed-askgenz-01', 754, 'published', 18400, interval '1 day'),
  ('AG-10533', 'Overthinking? Try this 3-step reset', 'Why the brain loops on small decisions, and a reset you can use today.',
   'https://www.youtube.com/watch?v=seed-askgenz-02', 486, 'published', 15800, interval '2 days'),
  ('AG-10556', 'Will AI take your job? An honest answer', 'What AI changes for new graduates, and the skills that keep their value.',
   'https://www.youtube.com/watch?v=seed-askgenz-03', 612, 'published', 12100, interval '3 days'),
  ('AG-10401', 'Capitalism explained in 10 minutes', 'Markets, ownership and profit, and the arguments for and against.',
   'https://www.youtube.com/watch?v=seed-askgenz-04', 598, 'published', 9700, interval '4 days'),
  ('AG-10541', 'Doubt is not the enemy of faith', 'Why questioning has a long history inside religious traditions.',
   'https://www.youtube.com/watch?v=seed-askgenz-05', 540, 'under_review', 0, interval '0 days'),
  ('AG-10517', 'Capitalism vs socialism for Pakistan', 'Draft: comparing both systems against Pakistan''s economy.',
   null, null, 'draft', 0, interval '0 days')
) as v (code, title, description, url, duration, status, views, published_ago)
join public.questions q on q.code = v.code
join public.question_assignments x on x.question_id = q.id and x.status in ('accepted', 'completed');

update public.questions q
set status = s.final_status
from seed_questions s
where q.code = s.code and q.status is distinct from s.final_status;

-- -----------------------------------------------------------------------------
-- Display content
-- -----------------------------------------------------------------------------

insert into public.discussions (slug, title, category_id, reply_count, mentor_joined, participants, last_activity_at)
select d.slug, d.title, c.id, d.replies, d.mentor_joined, d.participants::jsonb, now() - d.ago
from (values
  ('can-science-and-faith-coexist', 'Can science and faith actually coexist, or do we have to pick one?',
   'religion-faith-spirituality', 389, true,
   '[{"name":"Ayesha M","tone":"violet"},{"name":"Bilal K","tone":"cyan"},{"name":"Noor F","tone":"amber"}]', interval '40 minutes'),
  ('is-social-media-making-us-lonely', 'Is social media making our generation lonelier?',
   'culture-society', 256, false,
   '[{"name":"Hassan A","tone":"bubblegum"},{"name":"Mehak R","tone":"violet"},{"name":"Taha S","tone":"cyan"}]', interval '2 hours'),
  ('freedom-of-expression-limits', 'Freedom of expression: where should the line be?',
   'ideologies-political-philosophy', 412, true,
   '[{"name":"Fatima Z","tone":"amber"},{"name":"Umer N","tone":"violet"},{"name":"Hiba Q","tone":"bubblegum"}]', interval '3 hours')
) as d (slug, title, category_slug, replies, mentor_joined, participants, ago)
join public.categories c on c.slug = d.category_slug;

insert into public.live_sessions (slug, title, host_id, category_id, tone, starts_at, duration_minutes)
select s.slug, s.title, s.host::uuid, c.id, s.tone::public.tone, date_trunc('hour', now()) + s.in_days, s.minutes
from (values
  ('ask-an-atheism-expert',    'Ask an Atheism Expert',    'a0000000-0000-4000-8000-000000000001', 'religion-faith-spirituality',     'violet',    interval '4 days',  60),
  ('understanding-capitalism', 'Understanding Capitalism', 'a0000000-0000-4000-8000-000000000003', 'ideologies-political-philosophy', 'amber',     interval '6 days',  75),
  ('faith-and-modern-science', 'Faith and Modern Science', 'a0000000-0000-4000-8000-000000000001', 'religion-faith-spirituality',     'violet',    interval '7 days',  60),
  ('gen-z-and-social-media',   'Gen Z and Social Media',   'a0000000-0000-4000-8000-000000000005', 'culture-society',                 'bubblegum', interval '8 days',  60),
  ('the-future-of-pakistan',   'The Future of Pakistan',   'a0000000-0000-4000-8000-000000000005', 'pakistan-contemporary-issues',    'cyan',      interval '10 days', 90)
) as s (slug, title, host, category_slug, tone, in_days, minutes)
join public.categories c on c.slug = s.category_slug;

insert into public.testimonials (quote, name, detail, tone, sort_order, is_published) values
  ('I asked something I couldn''t ask anyone at home. The answer was respectful and actually made me think.',
   'Anonymous', 'Asked about Religious Doubts', 'violet', 1, true),
  ('The overthinking video was 8 minutes and it helped more than a year of scrolling advice reels.',
   'Areeba, 19', 'Student, Lahore', 'cyan', 2, true),
  ('Finally someone explained capitalism and socialism without telling me which side to hate.',
   'Hamza, 22', 'Graduate, Karachi', 'amber', 3, true);

drop table seed_questions;
drop table seed_people;

-- -----------------------------------------------------------------------------
-- Conversations (asker ↔ mentor ↔ admin). Seeded through the same triggers
-- the app uses, so sender kinds and anonymity are worked out by the database.
-- -----------------------------------------------------------------------------

insert into public.question_messages (question_id, sender_id, audience, body, created_at)
select q.id,
       case m.who when 'asker' then q.author_id else m.who::uuid end,
       m.audience::public.message_audience,
       m.body,
       now()
from (values
  (1, 'AG-10541', 'e0000000-0000-4000-8000-000000000002', 'staff',
   'Sensitive one. The asker is anonymous and young, so please keep the tone gentle.'),
  (2, 'AG-10541', 'a0000000-0000-4000-8000-000000000001', 'everyone',
   'Thank you for trusting us with this. Before I record: is the doubt about God''s existence, or about religious rules you were taught?'),
  (3, 'AG-10541', 'asker', 'everyone',
   'Mostly the rules. I still believe, but I''m scared that asking questions means I''m losing my faith.'),
  (4, 'AG-10541', 'a0000000-0000-4000-8000-000000000001', 'everyone',
   'That helps a lot. I''ll focus the answer on that. You''ll get it within two days.'),
  (5, 'AG-10541', 'e0000000-0000-4000-8000-000000000002', 'staff',
   'Video received. Reviewing it now; please add a short source list in the description.'),
  (1, 'AG-10517', 'a0000000-0000-4000-8000-000000000003', 'everyone',
   'Should I compare the two systems in theory, or look at what Pakistan has actually tried since the 1970s?'),
  (2, 'AG-10517', 'asker', 'everyone',
   'What Pakistan actually tried, please. The theory is everywhere already.'),
  (1, 'AG-10560', 'e0000000-0000-4000-8000-000000000002', 'staff',
   'Mahnoor, could you accept or decline by tomorrow? The asker is waiting.')
) as m (seq, code, who, audience, body)
join public.questions q on q.code = m.code
order by m.code, m.seq;
