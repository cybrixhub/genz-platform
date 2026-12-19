# Ask GenZ build plan

This follows the phases in the requirements document. **Done so far:** the public site and design system, and the database schema with access tests (milestone M1).

## Phase 1 (MVP, per the requirements)

The core loop: **ask → admin assigns a mentor → mentor records a video → admin approves → published, asker notified.**

| Milestone | Scope | Status |
| --- | --- | --- |
| **M1 Database** | Roles (super admin, admin, moderator, mentor, member), 8 categories / 90 subcategories, questions with AG-codes and anonymity, 9 statuses, multi-mentor assignment, video workflow, status history, notifications, audit log, RLS, 78 pgTAP tests | Live on Supabase (all 5 migrations) |
| **M2 Authentication** | Supabase clients, `proxy.ts`, data access layer, sign up / log in / reset / confirm, onboarding (handle, interests, age 16+), separate mentor login entry, role guards on `/dashboard`, `/mentor`, `/admin` | In progress. Done: sign up, email confirm (`/auth/confirm`), log in, log out, onboarding (`/welcome`), `proxy.ts` session refresh, data access layer (`lib/auth.ts`). Left: password reset, magic link, mentor login entry, role guards |
| **M3 Real public pages** | `lib/data` reads Supabase with caching, question / mentor / category detail pages, search and filters, remove mock data | |
| **M4 Ask flow + user dashboard** | Ask form (title, details, category, subcategory, preferred mentor, anonymous, attachment), Question ID shown, my questions with status timeline, notifications | In progress. Done: ask form saving to Supabase with Question ID. Left: attachment, my questions with status timeline, notifications |
| **M5 Mentor portal** | Assignments inbox (new, pending, in progress), accept / decline, video submission (YouTube link or upload), drafts, admin feedback and resubmission, deadlines, own stats, profile | |
| **M6 Admin dashboard** | Question review queue, assign one or more mentors with deadline and urgency, video review (approve, reject with feedback, publish), mentor creation and verification, roles, reports, audit log | |
| **M7 Hardening** | Security headers, loading and error states, accessibility pass on forms, email notifications, final test run | |

## Phase 2 (requirements): community

Discussions and comments, polls, bookmarks, following mentors, and richer search. The `discussions` table is display-only until then.

## Phase 3 (requirements): AI, live sessions, learning paths

Live sessions with registration (the `live_sessions` table is display-only until then), AI-assisted search and duplicate detection, and learning paths.

## Decisions already made

| Decision | Choice |
| --- | --- |
| Hosting for the database | A hosted Supabase project, which you create |
| Sign-in | Email + password, plus magic link |
| Minimum age | 16+ |
| Who answers | **Only mentors assigned by an admin**, by video. This replaces the earlier "anyone signed in can answer" default, to match the requirements |
| Mentor accounts | Created or approved by admins only. Mentors cannot sign themselves up |
| Visibility | Questions stay private until an admin reviews them. Anonymous askers are never exposed |

## Architecture notes (Next 16 + Supabase)

- **Public reads** use a cookie-less client inside `'use cache'` functions with `cacheTag` and `cacheLife`, so pages keep a static shell.
- **Session reads** sit in `<Suspense>` islands, using `'use cache: private'` where they are cached.
- **Mutations are Server Actions.** Each one re-checks the role, validates with zod, writes through the RLS-scoped client, then calls `updateTag`.
- **Layouts** for `/dashboard`, `/mentor` and `/admin` check the role on the server. Proxy redirects are only a convenience: the data access layer and RLS are the real gates.
