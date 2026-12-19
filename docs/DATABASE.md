# Database: setup and operations

Everything lives in `supabase/`:

| Path | What it is |
| --- | --- |
| `config.jsonc` | Local-stack settings: auth rules, redirect URLs, access-token hook |
| `migrations/…_foundation.sql` | Roles, profiles, private account data (age 16+), role helpers, audit log |
| `migrations/…_content.sql` | The 8 categories and 90 subcategories, mentors, questions, assignments, video answers, status history, notifications, applications, reports, display content, read views |
| `migrations/…_rls.sql` | Grants (table and column level) and Row Level Security policies |
| `migrations/…_auth_hook.sql` | Adds `user_role` to every access token |
| `seed.sql` | Fictional development data matching the UI mock data |
| `tests/database/access.test.sql` | 78 pgTAP tests: access per role, mentor isolation, anonymity and the full workflow |

## Roles

| Role | Can |
| --- | --- |
| Guest (signed out) | Browse categories, mentors, public questions and published videos |
| `member` | Ask (optionally anonymously), track own questions, get notifications, report content, apply to be a mentor |
| `mentor` | See **only** their own assignments, accept or decline, record and submit videos, edit own profile copy |
| `moderator` | See every question, read and resolve reports, hide or unhide questions (never rewrite them) |
| `admin` | Review questions, assign one or more mentors, review / reject / publish videos, manage mentors, read the audit log, grant member / moderator / mentor roles |
| `super_admin` | Everything an admin can do, plus granting or removing admin rights |

## The question workflow

```
member asks ─► submitted ─► under_review ─► assigned ─► accepted ─► in_progress
   (AG-code)    (private)    (admin)        (admin picks   (mentor     (mentor starts
                                             1+ mentors)    accepts)    a video draft)
                                                                            │
                     published ◄─ admin_review ◄─ answer_submitted ◄────────┘
                     (video live,   (admin reviews;  (mentor submits;
                      asker told)    reject → back    video locked)
                                     to in_progress)
```

- **Statuses move by themselves.** The database changes the question status when an admin assigns, a mentor accepts, a video is submitted, reviewed or published. Nobody types a status, except an admin closing or re-reviewing a question.
- **Video statuses:** draft → submitted → under_review → approved → published. Rejected sends it back to the mentor with feedback, which is required.
- **Every status change** is written to `question_status_history`. The asker gets a notification for every change.
- **If every mentor declines**, the question goes back to `under_review` for the admin.
- **A question is published only when a video is published.**

## Privacy rules built into the schema

- **Anonymous means anonymous.** `questions.author_id` is never granted to clients. They read `public_author_id`, which is null for anonymous questions, or use the `question_feed` and `my_questions` views. Clients must select explicit columns from `questions` and never use `*`.
- **Anonymous to staff too.** `question_status_history.changed_by` keeps the real account for the audit trail but is never granted to clients. Staff read `changed_by_kind` and `public_changed_by`, which is null for an anonymous asker. Only the asker can change `is_anonymous`. Anyone with the Supabase dashboard or the service key can still see the real account, so keep that access to the project owner.
- **Questions stay private until an admin reviews them** and sets `is_public`.
- **Mentor isolation.** A mentor sees only their own assignments, admin notes, drafts and feedback. They see only the questions assigned to them, plus public ones.
- **Admin feedback is never public.** It is cleared from a video when it is published; the audit log keeps it.

## One-time setup (hosted Supabase project)

1. Create a project at supabase.com (the free tier is fine). Pick a region close to your users.
2. Copy `.env.example` to `.env.local`. From **Project Settings → API Keys**, fill in the URL and the publishable key.
3. Sign the CLI in to your Supabase account (this opens a browser). Then link the project and push the schema with the seed data. `db:link` asks for the project ref and the database password:
   ```powershell
   npx supabase login
   npm run db:link
   npm run db:seed
   ```
4. Generate TypeScript types from the live schema:
   ```powershell
   npm run db:types
   ```
5. In the dashboard, match `config.jsonc` (hosted projects don't read that file):
   - **Authentication → URL Configuration:** set Site URL to `http://localhost:3000`, and add the redirect URL `http://localhost:3000/**`.
   - **Authentication → Sign In / Providers → Email:** turn on "Confirm email". Set the minimum password length to 8, with letters and digits.
   - **Authentication → Hooks:** enable **Customize Access Token** → `public.custom_access_token_hook`.
6. Make yourself the first super admin. Register through the app first, then run this in the SQL editor:
   ```sql
   select public.set_user_role(
     (select id from auth.users where email = 'you@example.com'), 'super_admin');
   ```
   There is no public admin sign-up. Admins and mentors are ordinary accounts promoted with `set_user_role()`: from the SQL editor (any role), or by a signed-in admin (member, moderator, mentor) or super admin (any role). The person logs out and back in so their token carries the new `user_role` claim; `/admin` and `/mentor` check the claim in `proxy.ts` and the database role in their layouts.
7. For local development only, you can turn off **Confirm email** so new accounts sign in straight away. The app handles both settings. Keep it on for the live site, with custom SMTP (**Authentication → Emails → SMTP Settings**): Supabase's built-in email only delivers to your project team, two emails an hour.

## Everyday commands

| Command | Does |
| --- | --- |
| `npx supabase migration new <name>` | Creates a new, empty migration file |
| `npm run db:push` | Applies new migrations to the linked project |
| `npm run db:types` | Regenerates `src/types/database.ts` after schema changes |
| `npm run db:test` | Runs the pgTAP tests against the linked project |

Supabase CLI 3 targets a local stack by default, so these scripts pass `--remote` to reach your linked hosted project.

## Running the tests

- **Against the linked project:** run `npm run db:test`. If the CLI reports that it needs Docker, use one of the next two options.
- **With Docker locally:** run `npx supabase start`, then `npx supabase test db`.
- **SQL editor, no tools needed:** enable the `pgtap` extension (Database → Extensions). Paste `supabase/tests/database/access.test.sql` into the SQL editor and run it. The last result reads `# 78/78 passed`. Everything rolls back, so it leaves no data behind.

## Administration from SQL (until the admin dashboard ships)

```sql
-- Roles (admins: member / moderator / mentor; super admins: also admin / super_admin)
select public.set_user_role('<user id>', 'moderator');

-- Make an existing account a mentor, with a public profile
select public.set_user_role('<user id>', 'mentor');
insert into public.mentor_profiles (profile_id, slug, title, intro, qualifications, expertise, verified)
values ('<user id>', 'first-last', 'Counselling psychologist', 'Short intro', 'MS Clinical Psychology',
        array['Anxiety and Stress'], true);

-- Mentor applications
select id, title, statement from public.mentor_applications where status = 'pending';
select public.review_mentor_application('<application id>', true);               -- approve
select public.review_mentor_application('<application id>', false, 'Reason');    -- reject
```

From the SQL editor these run as the trusted backend. Assigning mentors and reviewing videos are done through the admin dashboard, which writes as the signed-in admin so that the audit log records who did it.

## Rules worth knowing

- **New tables are invisible to the app** until a migration gives them explicit grants and policies. That is on purpose.
- **Categories ship in a migration, not the seed.** They are product content, so production gets them too.
- **Removing someone's mentor role unlists them and cancels their open assignments.**
- **Seed accounts can't sign in.** They have no password and use the reserved `.invalid` email domain.
- **The age check uses birth year,** so a user is accepted in the calendar year they turn 16.
- **Attachments** are stored as a path in a private `question-attachments` storage bucket. The bucket and its policies are created with the ask form.

## Conversations and content management

Migration `20261211120400_conversations_content.sql`.

**Question conversations (`question_messages`, `message_threads` view).** Every question has one thread between the asker, the mentors assigned to it and admins.

- `audience = 'everyone'`: seen by the asker, the assigned mentors and admins.
- `audience = 'staff'`: assigned mentors and admins only. Askers can never read or post these.
- Mentors who declined (or were cancelled) lose access. Other members never see a thread.
- Clients always post as themselves; the database decides `sender_kind` (asker, mentor or admin).
- The real `sender_id` is never granted to clients. `public_sender_id` is null for an anonymous asker, so a mentor never learns who asked. Turning a question anonymous later also clears it on earlier messages.
- Closed questions only accept messages from admins. Only admins can delete messages, and deletions are audited.
- New messages notify the asker (unless staff-only) and the active mentors.

**Content management (admins only).** Admins edit from `/admin/content`:

- `site_blocks`: headline and announcement text, switched on or off with `is_published`. Pages look blocks up by `key`; new keys come from migrations.
- Category names, descriptions, tones and order. Slugs, letters and icons are fixed so links never break.
- Subtopics, discussions, live sessions and testimonials. Drafts (`is_published = false`) stay hidden from the public.
- Every content change from the app is written to `audit_log` as `content.insert`, `content.update` or `content.delete`.

Tests: 37 new pgTAP checks in `supabase/tests/database/access.test.sql` (115 in total).

## Member features (migration `20261216120000_member_features.sql`, live since 2026-12-16)

Additive only; no existing table, policy or function changes.

- `video_bookmarks`: a member's saved videos. Only published videos can be saved; each member sees only their own.
- `mentor_follows`: mentors a member follows. Only listed mentors; each member sees only their own.
- Notifications:
  - The asker gets "We got your question" when a question is submitted.
  - Admins get "New question to review" with the code and title only, never the asker.
  - Admins are told when a mentor accepts or declines an assignment, and when a video is submitted for review.
- Realtime: `notifications` joins the `supabase_realtime` publication. Dashboards refresh when a notification arrives. RLS means each user only hears their own.
- `question_messages` is deliberately left out of Realtime, because a Realtime row would carry `sender_id`. Message alerts reach people through notifications. The admin inbox re-checks every 20 seconds.

Apply with `npm run db:push` only after review. Then regenerate types with `npm run db:types`.

## Mentor applications (migration `20261216130000_mentor_applications.sql`, live since 2026-12-16)

The only way to become a mentor. Every sign-up is a member; "Apply as a mentor" files a pending
application (server-side with the secret key at sign-up, or with the member's own session from
the dashboard). The account stays a member until a **super admin** approves.

- `mentor_applications` gains `youtube_url`, `instagram_url`, `facebook_url`, `tiktok_url`, `other_url`
  (https links to the right site; at least one link required) and `email`, copied from `auth.users`
  by a trigger, never sent by a client.
- Reading applications: the applicant (own rows) and super admins only. Normal admins see none.
- New application: every super admin gets an in-app notification; the applicant gets a confirmation.
- `review_mentor_application`: super admins only, row-locked (no double approval), refuses staff
  accounts. Approval: role `mentor`, listed profile with the introduction and topics. Rejection: role
  stays `member`, `reviewed_by`/`reviewed_at` saved, note sent to the applicant, who may apply again.
- `set_user_role`: only super admins give or take the mentor role, and only to an account with an
  approved application (or a former mentor).
- `set_mentor_active(mentor, active)`: super admins pause or restore a mentor. Paused: role `member`,
  unlisted, open assignments cancelled; profile, videos and history kept.
- Emails: in-app notifications only for now; an email provider comes later.
