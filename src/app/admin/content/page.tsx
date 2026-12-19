import type { Metadata } from "next";
import { CalendarClock, Lock, MessagesSquare, UserRound } from "lucide-react";
import { Chip } from "@/components/ui/chip";
import { CategoryIcon } from "@/components/cards/category-icon";
import { EmptyState, PageIntro, Panel } from "@/components/dashboard/panel";
import { ActionButton } from "@/components/dashboard/action-button";
import { CategoryForm, SiteBlockForm } from "@/components/admin/forms";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { getCategories, getCategoryMap } from "@/lib/data";
import { getAdminContent } from "@/lib/data/staff";
import { requestNow } from "@/lib/data/member";
import { setContentPublished } from "@/lib/actions/admin";
import { formatRelative, formatSessionDate } from "@/lib/format";
import { toneSoft } from "@/lib/tones";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Content" };

export default async function AdminContentPage() {
  await requireRole([...ADMIN_ROLES], "/admin/content");
  const [content, categories, categoryMap, now] = await Promise.all([
    getAdminContent(),
    getCategories(),
    getCategoryMap(),
    requestNow(),
  ]);

  return (
    <>
      <PageIntro
        eyebrow="Content"
        title="Everything people see on the site."
        description="Only admins can change content here. Drafts stay hidden until you publish them, and every change is recorded in the audit log."
      />

      <Panel id="site-text" title="Site text" description="Headlines and announcements on the public pages." className="mt-8">
        {content.blocks.length ? (
          <ul className="grid gap-3 lg:grid-cols-3">
            {content.blocks.map((block) => (
              <li key={block.id} className="flex flex-col rounded-xl border border-line p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold">{block.label}</p>
                  <PublishChip published={block.isPublished} />
                </div>
                <SiteBlockForm block={block} />
                <p className="mt-3 text-xs text-ink-muted">
                  {block.updatedBy ? `Edited by ${block.updatedBy}, ` : "Updated "}
                  {formatRelative(block.updatedAt, now)}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState>No site text blocks exist.</EmptyState>
        )}
      </Panel>

      <Panel
        id="topics"
        title="Topics"
        description="The eight categories from the requirements. Names and descriptions can change; the categories themselves are fixed."
        className="mt-6"
        flush
      >
        <ul className="divide-y divide-line">
          {categories.map((category) => (
            <li key={category.id} className="grid gap-4 p-5 lg:grid-cols-[18rem_minmax(0,1fr)]">
              <div className="flex min-w-0 gap-3">
                <span className={cn("inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-line", toneSoft[category.tone])}>
                  <CategoryIcon name={category.icon} className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-base font-semibold">
                    <span className="text-ink-muted">{category.letter}</span>
                    {category.name}
                  </p>
                  <p className="text-sm text-ink-muted">{category.subtopics.length} subtopics</p>
                </div>
              </div>
              <CategoryForm category={category} />
            </li>
          ))}
        </ul>
        <p className="flex items-center gap-1.5 border-t border-line px-5 py-3 text-xs text-ink-muted">
          <Lock className="size-3.5" aria-hidden="true" />
          Category links (slugs) are locked by the database so old links never break.
        </p>
      </Panel>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel id="sessions" title="Live sessions" description="Upcoming published sessions show on the homepage.">
          {content.sessions.length ? (
            <ul className="grid gap-3">
              {content.sessions.map((session) => {
                const date = formatSessionDate(session.startsAt);
                return (
                  <li key={session.id} className="flex flex-wrap gap-3 rounded-xl border border-line p-3.5">
                    <span className={cn("flex w-14 shrink-0 flex-col items-center justify-center rounded-xl border border-line py-1.5", toneSoft[session.tone])}>
                      <span className="text-lg font-bold leading-none">{date.day}</span>
                      <span className="text-[0.6875rem] font-semibold">{date.month}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold leading-snug">{session.title}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-ink-muted">
                        <span className="inline-flex items-center gap-1">
                          <UserRound className="size-3.5" aria-hidden="true" />
                          {session.hostName}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarClock className="size-3.5" aria-hidden="true" />
                          {date.time} · {session.durationMinutes} min
                        </span>
                      </p>
                    </div>
                    <PublishToggle table="live_sessions" id={session.id} published={session.published} />
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState>No live sessions yet.</EmptyState>
          )}
        </Panel>

        <Panel id="discussions" title="Discussions" description="Featured conversations on the homepage.">
          {content.discussions.length ? (
            <ul className="grid gap-3">
              {content.discussions.map((discussion) => (
                <li key={discussion.id} className="flex flex-wrap items-start gap-3 rounded-xl border border-line p-3.5">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-cloud">
                    <MessagesSquare className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold leading-snug">{discussion.title}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {categoryMap[discussion.categorySlug]?.shortName} · {discussion.replies} replies ·{" "}
                      {formatRelative(discussion.lastActivityAt, now)}
                    </p>
                  </div>
                  <PublishToggle table="discussions" id={discussion.id} published={discussion.published} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState>No discussions yet.</EmptyState>
          )}
        </Panel>
      </div>

      <Panel id="testimonials" title="Testimonials" description="Quotes from askers. Only publish with their permission." className="mt-6">
        {content.testimonials.length ? (
          <ul className="grid gap-3 md:grid-cols-3">
            {content.testimonials.map((t) => (
              <li key={t.id} className="flex flex-col rounded-xl border border-line p-4">
                <p className="text-sm leading-relaxed">“{t.quote}”</p>
                <p className="mt-3 text-sm font-semibold">{t.name}</p>
                <p className="text-xs text-ink-muted">{t.detail}</p>
                <div className="mt-auto pt-4">
                  <PublishToggle table="testimonials" id={t.id} published={t.published} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState>No testimonials yet.</EmptyState>
        )}
      </Panel>
    </>
  );
}

function PublishChip({ published }: { published: boolean }) {
  return <Chip tone={published ? "cyan" : "paper"}>{published ? "Live" : "Draft"}</Chip>;
}

function PublishToggle({ table, id, published }: { table: "discussions" | "live_sessions" | "testimonials"; id: string; published: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <PublishChip published={published} />
      <ActionButton action={setContentPublished.bind(null, table, id, !published)} className="h-8 px-3 text-xs">
        {published ? "Unpublish" : "Publish"}
      </ActionButton>
    </span>
  );
}
