# GENZ: Ask freely. Think deeply. Learn better.

A knowledge and mentorship platform for students and young adults. This is **Phase 1**: the public
website, the design system and the route architecture. It has no backend, authentication or database
yet, and every piece of content is clearly marked mock data.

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
    globals.css           Design tokens (@theme): colours, type, radii, shadows
    (site)/               Public site, wrapped in Navbar + Footer
      page.tsx            Homepage
      mentors/ questions/ questions/ask/ topics/ about/
    (auth)/               /login and /register (Supabase Auth in Phase 2)
    dashboard/            Member area: own layout, future role guard
    mentor/               Mentor portal: own layout, future role guard
    admin/                Admin console: own layout, future role guard
    sitemap.ts robots.ts not-found.tsx
  components/
    ui/                   Button, Badge, Avatar, Container, Section
    brand/                SVG logo mark and wordmark
    layout/               Navbar, MobileNav, NavLink, Footer, MinimalShell
    cards/                MentorCard, QuestionRow, TopicTile, VideoCard, DiscussionRow, SessionCard
    home/                 One file per homepage section
    motion/               MotionProvider, Reveal (client islands)
    shared/               PageHeader, PhaseNotice
    topics/               TopicIcon map
  config/                 site.ts (brand), navigation.ts
  data/mock/              MOCK DATA only
  lib/data/               Data access layer: the only thing the UI calls
  lib/                    utils (cn, initials), format (numbers, dates)
  types/                  Domain types that mirror the planned database schema
docs/BRAND.md             Name alternatives and identity direction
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

1. **Phase 2:** PostgreSQL schema, Supabase Auth, real questions, mentors and topics, the ask flow.
2. **Phase 3:** member dashboard and individual mentor portals (inbox, answers, video upload).
3. **Phase 4:** admin console (verification, moderation, roles, analytics).
