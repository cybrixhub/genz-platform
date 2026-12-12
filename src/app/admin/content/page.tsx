import type { Metadata } from "next";
import { CalendarClock, ExternalLink, Lock, MessagesSquare, UserRound } from "lucide-react";
import { Chip } from "@/components/ui/chip";
import { CategoryIcon } from "@/components/cards/category-icon";
import { PageIntro, Panel } from "@/components/dashboard/panel";
import { LockedAction } from "@/components/dashboard/widgets";
import {
  getCategories,
  getCategoryMap,
  getDiscussions,
  getSiteBlocks,
  getTestimonials,
  getUpcomingSessions,
  referenceNow,
} from "@/lib/data";
import { formatRelative, formatSessionDate } from "@/lib/format";
import { toneSoft } from "@/lib/tones";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Content" };

export default async function AdminContentPage() {
  const [blocks, categories, categoryMap, sessions, discussions, testimonials] = await Promise.all([
    getSiteBlocks(),
    getCategories(),
    getCategoryMap(),
    getUpcomingSessions(),
    getDiscussions(),
    getTestimonials(),
  ]);

  return (
    <>
      <PageIntro
        eyebrow="Content"
        title="Everything people see on the site."
        description="Only admins can change content here. Drafts stay hidden until you publish them, and every change is recorded in the audit log."
      />

      <Panel
        id="site-text"
        title="Site text"
        description="Headlines and announcements on the public pages."
        className="mt-8"
      >
        <ul className="grid gap-3 lg:grid-cols-3">
          {blocks.map((block) => (
            <li key={block.id} className="flex flex-col rounded-2xl border-2 border-ink p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold">{block.label}</p>
                <PublishChip published={block.isPublished} />
              </div>
              <p className="mt-3 font-display text-base font-extrabold leading-snug tracking-[-0.02em]">{block.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">{block.body}</p>
              {block.ctaLabel && block.ctaHref ? (
                <p className="mt-3 inline-flex items-center gap-1 self-start rounded-lg bg-cloud px-2 py-1 text-xs font-bold">
                  <ExternalLink className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
                  {block.ctaLabel} → {block.ctaHref}
                </p>
              ) : null}
              <p className="mt-auto pt-4 text-xs text-ink-muted">
                Edited by {block.updatedBy}, {formatRelative(block.updatedAt, referenceNow)}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <LockedAction>Edit</LockedAction>
                <LockedAction variant={block.isPublished ? "paper" : "primary"}>
                  {block.isPublished ? "Unpublish" : "Publish"}
                </LockedAction>
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel
        id="topics"
        title="Topics"
        description="The eight categories from the requirements. Names, descriptions and subtopics can change; the categories themselves are fixed."
        className="mt-6"
        flush
      >
        <ul className="divide-y-2 divide-ink/10">
          {categories.map((category) => (
            <li key={category.id} className="grid gap-3 p-5 sm:px-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
              <div className="flex min-w-0 gap-3">
                <span
                  className={cn(
                    "inline-flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-ink",
                    toneSoft[category.tone],
                  )}
                >
                  <CategoryIcon name={category.icon} className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-display text-base font-extrabold tracking-[-0.02em]">
                    <span className="text-ink-muted">{category.letter}</span>
                    {category.name}
                  </p>
                  <p className="text-sm text-ink-muted">
                    {category.subtopics.length} subtopics · {category.description}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 md:justify-end">
                <LockedAction>Edit</LockedAction>
                <LockedAction>Subtopics</LockedAction>
              </div>
            </li>
          ))}
        </ul>
        <p className="flex items-center gap-1.5 border-t-2 border-ink/10 px-5 py-3 text-xs font-semibold text-ink-muted sm:px-6">
          <Lock className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
          Category links (slugs) are locked by the database so old links never break.
        </p>
      </Panel>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel
          id="sessions"
          title="Live sessions"
          description="Upcoming sessions shown on the homepage."
          action={<LockedAction variant="amber">New session</LockedAction>}
        >
          <ul className="grid gap-3">
            {sessions.map((session) => {
              const date = formatSessionDate(session.startsAt);
              return (
                <li key={session.id} className="flex gap-3 rounded-2xl border-2 border-ink p-3.5">
                  <span
                    className={cn(
                      "flex w-14 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-ink py-1.5",
                      toneSoft[session.tone],
                    )}
                  >
                    <span className="font-display text-lg font-black leading-none">{date.day}</span>
                    <span className="text-[0.6875rem] font-bold uppercase">{date.month}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-sm font-extrabold leading-snug">{session.title}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <UserRound className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
                        {session.hostName}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CalendarClock className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
                        {date.time} · {session.durationMinutes} min
                      </span>
                    </p>
                  </div>
                  <PublishChip published />
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel
          id="discussions"
          title="Discussions"
          description="Featured conversations on the homepage."
          action={<LockedAction variant="amber">New discussion</LockedAction>}
        >
          <ul className="grid gap-3">
            {discussions.map((discussion) => (
              <li key={discussion.id} className="flex items-start gap-3 rounded-2xl border-2 border-ink p-3.5">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-cloud">
                  <MessagesSquare className="size-5" strokeWidth={2.5} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-extrabold leading-snug">{discussion.title}</p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {categoryMap[discussion.categorySlug]?.shortName} · {discussion.replies} replies ·{" "}
                    {formatRelative(discussion.lastActivityAt, referenceNow)}
                  </p>
                </div>
                <PublishChip published />
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel
        id="testimonials"
        title="Testimonials"
        description="Quotes from askers. Only publish with their permission."
        className="mt-6"
        action={<LockedAction variant="amber">New testimonial</LockedAction>}
      >
        <ul className="grid gap-3 md:grid-cols-3">
          {testimonials.map((t) => (
            <li key={t.id} className={cn("flex flex-col rounded-2xl border-2 border-ink p-4", toneSoft[t.tone])}>
              <p className="text-sm leading-relaxed">“{t.quote}”</p>
              <p className="mt-3 text-sm font-bold">{t.name}</p>
              <p className="text-xs text-ink-muted">{t.detail}</p>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
                <PublishChip published />
                <LockedAction>Edit</LockedAction>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}

function PublishChip({ published }: { published: boolean }) {
  return <Chip tone={published ? "cyan" : "paper"}>{published ? "Live" : "Draft"}</Chip>;
}
