# Phase 2 plan: database, authentication and real content

**Goal:** replace every piece of mock data with PostgreSQL on Supabase, let people sign up and sign in, and
make the core loop work end to end: **ask → choose a mentor → get a written answer**.
Dashboards and portals keep their Phase 3 and 4 scope. Phase 2 adds only the role guards in front of them.

## Scope

**In scope**
- Supabase project, SQL migrations, Row Level Security (RLS) on every table, seed data
- Supabase Auth: email + password and magic link, email confirmation, password reset
- Onboarding: choose a handle, pick topics, confirm age
- Real read paths for the homepage, `/mentors`, `/questions`, `/topics`
- New detail pages: `/questions/[slug]`, `/mentors/[slug]`, `/topics/[slug]`
- Search and filters on `/questions` (Postgres full-text search, no extra service)
- Ask flow (`/questions/ask`), written answers, upvotes, reporting content
- "Become a mentor" application form (admins approve in the Supabase dashboard until Phase 4)
- Server-side role guards on `/dashboard`, `/mentor`, `/admin`

**Out of scope (later phases)**
- Video upload and streaming, mentor inbox, answer editor (Phase 3, mentor portal)
- Live session booking, discussion posting, notifications beyond auth emails (Phase 3)
- Admin approval UI, moderation queue, analytics (Phase 4)
- Google or Apple sign-in (added once OAuth credentials exist)

## New dependencies

| Package | Why |
| --- | --- |
| `@supabase/supabase-js` | Database, auth and storage client |
| `@supabase/ssr` | Cookie-based sessions for Server Components, Server Actions and Proxy |
| `zod` | Validates every form and Server Action input on the server |
| `server-only` | Build error if server code (keys, DAL) is imported into a client component |
| `supabase` (dev) | CLI for migrations, local stack, type generation and RLS tests |

No ORM: the data layer uses typed `supabase-js` queries (types generated from the schema) plus SQL
migrations, so RLS applies to every query by default.

## Database schema

```
auth.users ─1:1─ profiles (id, handle, display_name, avatar_url, role, birth_year, onboarded_at)
                    │
                    ├─1:1─ mentor_profiles (headline, organization, bio, verified, response_hours_target, accent)
                    │         └─ mentor_topics ── topics (slug, name, description, icon)
                    ├─ mentor_applications (statement, links, topic_ids, status, reviewed_by, reviewed_at)
                    ├─ questions (slug, topic_id, title, body, requested_mentor_id, status,
                    │             upvote_count, answer_count, search tsvector, created_at)
                    │     ├─ answers (author_id, body, is_mentor_answer, created_at)
                    │     └─ question_votes (question_id, user_id), primary key on both
                    └─ reports (target_type, target_id, reason, status)

Seeded as display-only for Phase 2: discussions, live_sessions (read-only tables for the homepage)
```

- **Enums:** `user_role` (member, mentor, admin), `question_status` (open, answered, closed),
  `application_status` (pending, approved, rejected).
- **Counters** (`upvote_count`, `answer_count`) are kept by triggers, so list pages never count rows.
- **Slugs** are generated in SQL from the title plus a short id, so URLs stay stable when a title changes.
- **Search:** a generated `tsvector` on title and body with a GIN index, queried with `websearch_to_tsquery`.

## Security model (RBAC + RLS)

- **The role lives in `profiles.role`.** A Supabase custom access-token hook copies it into the JWT
  as `user_role`, so policies read `auth.jwt() ->> 'user_role'` without an extra query.
- **Users can never change their own role.** A trigger plus column privileges enforce this. Only
  admins, or the service role, change roles, and approving a mentor application promotes the user.
- **Policies by table:**
  - `topics`, public `questions`, `answers`, approved `mentor_profiles`: readable by anyone.
  - `questions`: insert only as yourself; update or delete your own while there are no answers yet.
  - `answers`: insert when signed in; `is_mentor_answer` is set by a trigger from the role, never by the client.
  - `question_votes`: one per user per question; insert or delete only your own.
  - `mentor_applications`: applicants see their own; admins see all.
  - `reports`: insert when signed in; only admins can read.
- **Rate limits** in SQL triggers (for example, 10 questions and 30 answers per hour per user). No new service.
- **The service-role key is server-only.** Only seeds and admin scripts use it, never request handling.
- **RLS tests** with pgTAP (`supabase test db`) cover every policy: anon, member, mentor, admin, and
  "another user's row".

## App architecture

```
src/
  proxy.ts                      Refreshes the Supabase session cookie; optimistic redirect for /dashboard, /mentor, /admin
  lib/supabase/
    server.ts                   createServerClient bound to cookies() (request-scoped)
    public.ts                   Cookie-less anon client for cacheable public reads
    browser.ts                  Browser client (used sparingly, e.g. auth state listener)
  lib/auth/
    dal.ts                      getCurrentUser() ('use cache: private'), requireUser(), requireRole()
  lib/data/                     Same function signatures as today, now backed by Supabase
    questions.ts mentors.ts topics.ts ...
  lib/validation/               zod schemas shared by forms and actions
  app/
    auth/callback/route.ts      Exchanges magic-link / confirmation codes for a session
    (auth)/login, register, reset-password, update-password
    (site)/onboarding
    (site)/questions/[slug]  mentors/[slug]  topics/[slug]
    (site)/become-a-mentor
    actions/                    Server Actions: askQuestion, postAnswer, toggleVote, applyAsMentor, reportContent
  types/database.ts             Generated by `supabase gen types`
supabase/
  migrations/                   Versioned SQL: schema, RLS, triggers, auth hook
  seed.sql                      Today's mock content, so the site looks the same after the cutover
  tests/                        pgTAP RLS tests
```

**How this fits Cache Components (Next 16):**
- **Public content stays fast.** Public reads use the cookie-less client inside `'use cache'` functions
  with `cacheTag` (for example `questions`, `question:<id>`, `mentor:<id>`) and `cacheLife('minutes')`.
  The homepage and listing pages keep a static shell.
- **Anything that reads the session sits in a `<Suspense>` island.** Examples: the navbar's
  "Log in" / avatar slot, the vote button state, the answer form. The rest of the page stays prerendered.
- **Mutations are Server Actions.** Each one re-checks the session and role, validates with zod,
  writes through the RLS-scoped client, then calls `updateTag(...)` so cached pages refresh at once.
- **The portal layouts check the role on the server.** `requireRole('mentor')` and friends run there,
  in addition to the Proxy redirect. Proxy is a convenience; the DAL and RLS are the real gates.

## Milestones

Each milestone ends with `npm run build`, lint and a browser check.

1. **2.1 Foundation:** `git init`, Supabase project link, initial migrations (schema, enums, triggers,
   RLS, auth hook), seed from the current mock data, generated types, pgTAP policy tests.
2. **2.2 Authentication:** Supabase clients, `proxy.ts`, DAL, login, register, reset and confirm pages,
   auth callback, onboarding (handle, topics, age), navbar user menu, role guards on portal layouts.
3. **2.3 Real read paths:** swap `lib/data` to Supabase with caching; question, mentor and topic detail
   pages; search and filters on `/questions`; delete `src/data/mock`.
4. **2.4 Core loop writes:** ask flow with mentor picker and duplicate suggestions, written answers,
   upvotes (optimistic UI), "Report" on questions and answers, empty and error states.
5. **2.5 Mentor applications:** "Become a mentor" form, application status on the user's side, and a
   documented SQL or dashboard approval step that promotes the role.
6. **2.6 Hardening:** rate-limit triggers, security headers (CSP), `loading` / `error` boundaries,
   accessibility pass on forms, final RLS test run, README and `.env.example` update.

## Definition of done

- No mock data remains; every list and detail page reads from Postgres.
- A new visitor can register, confirm email, onboard, ask a question addressed to a mentor, and a
  mentor account can answer it. The question then shows as answered.
- Every table has RLS enabled and pgTAP tests prove each role's access.
- Public pages still prerender a static shell; Lighthouse performance stays in the 90s.

## Decisions needed before starting

| Decision | Recommendation |
| --- | --- |
| Where Supabase runs in development | A hosted Supabase project for dev (you create it; free tier is fine). Local Docker stack optional. |
| Sign-in methods at launch | Email + password and magic link. Add Google later. |
| Minimum age | 16+. Under 16 brings parental-consent duties (GDPR-K / COPPA) and stricter moderation. |
| Who can answer | Anyone signed in can answer; mentor answers are highlighted and ranked first. |
| Version control | Initialise git now, before any keys exist, so `.env.local` is ignored from the first commit. |
