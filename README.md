# Ask GenZ: Ask Freely. Think Deeply. Learn Better.

A knowledge, mentorship and discussion platform for Gen Z. Built so far: the public website, the design
system, the route architecture and the database schema (`supabase/`, not yet connected to the app).
There is no sign-in yet, and every piece of content on the site is clearly marked mock data.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
npm run lint
```

## Stack

Next.js 16 (App Router, Cache Components, Turbopack), React 19, TypeScript, Tailwind CSS v4,
Lucide icons, Motion (LazyMotion, about 15kb), and fonts self-hosted through `next/font`.

## Structure

```
src/
  app/
    layout.tsx            Root: fonts, metadata, skip link, Motion provider
    globals.css           Design tokens (@theme) and chunky utilities (chunky, press, bg-grid)
    (site)/               Public site, wrapped in Navbar + Footer
      page.tsx            Homepage
      topics/ mentors/ questions/ questions/ask/ about/ contact/ privacy/
    (auth)/               /login and /register (Supabase Auth in Phase 2)
    dashboard/            Member area: own layout, future role guard
    mentor/               Mentor portal: own layout, future role guard
    admin/                Admin console: own layout, future role guard
    sitemap.ts robots.ts not-found.tsx
  components/
    ui/                   Button, Chip, Sticker, Avatar, Container, Section
    brand/                SVG logo mark and wordmark
    layout/               Navbar, MobileNav, NavLink, Footer, MinimalShell
    cards/                Category, Mentor, Question, Video, Discussion, Session, Testimonial cards
    home/                 One file per homepage section
    motion/               MotionProvider, Reveal (client islands)
    shared/               PageHeader, PhaseNotice
  config/                 site.ts (brand), navigation.ts
  data/categories.ts      The 8 topic areas and subtopics from the requirements (product content)
  data/mock/              MOCK DATA only (mentors, questions, videos, sessions, testimonials)
  lib/data/               Data access layer: the only thing the UI calls
  lib/                    utils, format, status (9 question statuses), tones
  types/                  Domain types that mirror the planned database schema
docs/BRAND.md             Logo, chunky style rules and palette
docs/BUILD-PLAN.md        Milestones, following the requirements document phases
docs/DATABASE.md          Supabase setup, commands, tests and admin tasks
supabase/                 Migrations, seed data, pgTAP access tests, local config
```

## Architecture notes

- **Server Components by default.** Only `NavLink` (active state), `MobileNav`, `MotionProvider` and
  `Reveal` are client components. Every route is prerendered as static.
- **Data boundary.** Components never import mock files directly. They call `src/lib/data`. In
  Phase 2, replace those function bodies with Supabase queries and keep the signatures.
- **RBAC-ready routing.** `dashboard`, `mentor` and `admin` each have their own layout. That is where
  server-side session and role checks go. Supabase RLS enforces the same rules at the database.
- **Rebranding.** Change `src/config/site.ts`. To change colours, edit the `@theme` block in
  `globals.css`.

## Roadmap

See [docs/BUILD-PLAN.md](docs/BUILD-PLAN.md). The database schema (roles, question workflow, mentor
assignments, video approval) is in `supabase/` and documented in [docs/DATABASE.md](docs/DATABASE.md).
