import { AlarmClock, BadgeCheck, EyeOff, Flame, Play, UserRound } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { PageIntro, Panel, StatGrid } from "@/components/dashboard/panel";
import { AssignmentPill, StatusPill, VideoPill } from "@/components/dashboard/status";
import { BarList, LockedAction } from "@/components/dashboard/widgets";
import { getAdminDashboard, getCategoryMap, referenceNow } from "@/lib/data";
import { questionStatus } from "@/lib/status";
import { formatDue, formatDuration, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

export default async function AdminPage() {
  const [data, categoryMap] = await Promise.all([getAdminDashboard(), getCategoryMap()]);
  const reviewQueue = [...data.reviewQueue].sort(
    (a, b) => Number(b.priority === "urgent") - Number(a.priority === "urgent") || a.askedAt.localeCompare(b.askedAt),
  );

  return (
    <>
      <PageIntro
        eyebrow="Admin dashboard"
        title="Platform at a glance."
        description="Review questions, assign mentors, approve videos and keep the community safe. Every action here is written to the audit log."
      />
      <StatGrid stats={data.stats} columns="lg:grid-cols-3 2xl:grid-cols-6" />

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Questions by status" description="Everything not yet closed.">
          <BarList
            label="Questions by status"
            unit="questions"
            rows={data.byStatus.map((r) => ({ key: r.status, label: questionStatus[r.status].label, value: r.count }))}
          />
        </Panel>
        <Panel title="Questions by topic" description="All time, across the eight categories.">
          <BarList
            label="Questions by topic"
            unit="questions"
            rows={data.byCategory.map((r) => ({
              key: r.categorySlug,
              label: categoryMap[r.categorySlug]?.name ?? r.categorySlug,
              value: r.count,
            }))}
          />
        </Panel>
      </div>

      <Panel
        id="review"
        title="Question review queue"
        description="New questions wait here until an admin approves and assigns them. Urgent first."
        className="mt-6"
        flush
      >
        <ul className="divide-y-2 divide-ink/10">
          {reviewQueue.map((q) => {
            const category = categoryMap[q.categorySlug];
            return (
              <li key={q.id} className="grid gap-3 p-5 sm:px-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill status={q.status} />
                    {q.priority === "urgent" ? <UrgentChip /> : null}
                    {category ? <Chip tone={category.tone}>{category.shortName}</Chip> : null}
                  </div>
                  <p className="mt-2.5 text-xs font-bold text-ink-muted">
                    {q.code} · {q.subtopic} · {formatRelative(q.askedAt, referenceNow)}
                  </p>
                  <h3 className="mt-0.5 font-display text-base font-extrabold leading-snug tracking-[-0.02em]">{q.title}</h3>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      {q.askedBy ? (
                        <UserRound className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
                      ) : (
                        <EyeOff className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
                      )}
                      {q.askedBy ?? "Anonymous asker"}
                    </span>
                    {q.preferredMentor ? <span>Prefers {q.preferredMentor}</span> : null}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 md:justify-end">
                  <LockedAction variant="primary">Approve &amp; assign</LockedAction>
                  <LockedAction>Close</LockedAction>
                </div>
              </li>
            );
          })}
        </ul>
      </Panel>

      <Panel
        id="assignments"
        title="Assignments in flight"
        description="A question can go to several mentors. Missed deadlines turn pink."
        className="mt-6"
      >
        <ul className="grid gap-3 md:grid-cols-2">
          {data.assignments.map((a) => {
            const due = formatDue(a.dueAt, referenceNow);
            return (
              <li key={a.id} className={cn("flex flex-col rounded-2xl border-2 border-ink p-4", due.overdue && "bg-blush")}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-ink-muted">{a.code}</span>
                  {a.priority === "urgent" ? <UrgentChip /> : null}
                  <span className="ml-auto inline-flex items-center gap-1 text-xs font-bold">
                    <AlarmClock className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
                    {due.label}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-base font-extrabold leading-snug tracking-[-0.02em]">{a.title}</h3>
                <ul className="mt-3 grid gap-2">
                  {a.mentors.map((m) => (
                    <li key={m.name} className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
                      {m.name}
                      <AssignmentPill status={m.status} />
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <LockedAction>Add mentor</LockedAction>
                  {due.overdue ? <LockedAction variant="amber">Send reminder</LockedAction> : null}
                </div>
              </li>
            );
          })}
        </ul>
      </Panel>

      <Panel
        id="videos"
        title="Video review"
        description="Approve, request changes with a note, then publish to the site and YouTube."
        className="mt-6"
        flush
      >
        <ul className="divide-y-2 divide-ink/10">
          {data.videoQueue.map((v) => (
            <li key={v.id} className="grid gap-3 p-5 sm:px-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
              <div className="flex min-w-0 gap-4">
                <span
                  aria-hidden="true"
                  className="hidden size-14 shrink-0 items-center justify-center rounded-2xl border-2 border-ink bg-ink text-paper sm:inline-flex"
                >
                  <Play className="ml-0.5 size-5 fill-current" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <VideoPill status={v.status} />
                    <span className="text-xs font-bold text-ink-muted">
                      {v.code} · {formatDuration(v.durationSeconds)} · {formatRelative(v.submittedAt, referenceNow)}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-extrabold leading-snug tracking-[-0.02em]">{v.title}</h3>
                  <p className="text-sm text-ink-muted">by {v.mentorName}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 md:justify-end">
                {v.status === "approved" ? (
                  <LockedAction variant="primary">Publish</LockedAction>
                ) : (
                  <>
                    <LockedAction variant="primary">Approve</LockedAction>
                    <LockedAction>Request changes</LockedAction>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel
        id="mentors"
        title="Mentors"
        description="Verification, current load and speed."
        className="mt-6"
        action={<LockedAction variant="amber">Add mentor</LockedAction>}
        flush
      >
        <div
          aria-hidden="true"
          className="hidden grid-cols-[minmax(0,1fr)_6rem_6rem_8rem] gap-4 border-b-2 border-ink/10 px-6 py-3 text-xs font-bold uppercase tracking-wide text-ink-muted md:grid"
        >
          <span>Mentor</span>
          <span className="text-right">Active</span>
          <span className="text-right">Published</span>
          <span className="text-right">Avg. response</span>
        </div>
        <ul className="divide-y-2 divide-ink/10">
          {data.mentors.map((m) => (
            <li
              key={m.id}
              className="grid grid-cols-3 gap-x-3 gap-y-3 p-5 sm:px-6 md:grid-cols-[minmax(0,1fr)_6rem_6rem_8rem] md:items-center md:gap-x-4 md:py-4"
            >
              <div className="col-span-3 flex min-w-0 items-center gap-3 md:col-span-1">
                <Avatar name={m.name} tone={m.tone} />
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-1 font-display text-sm font-extrabold">
                    {m.name}
                    {m.verified ? (
                      <BadgeCheck className="size-4 shrink-0 text-violet" strokeWidth={2.75} aria-label="Verified" />
                    ) : (
                      <Chip tone="amber" className="ml-1">
                        Unverified
                      </Chip>
                    )}
                  </p>
                  <p className="truncate text-sm text-ink-muted">{m.title}</p>
                </div>
              </div>
              <MentorFigure label="Active" value={String(m.active)} />
              <MentorFigure label="Published" value={String(m.published)} />
              <MentorFigure label="Avg. response" value={`${m.avgResponseHours}h`} warn={m.avgResponseHours > 24} />
            </li>
          ))}
        </ul>
      </Panel>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel
          id="reports"
          title="Reports"
          description="Flagged by the community."
          action={<Chip tone="bubblegum">{data.reports.length} open</Chip>}
        >
          <ul className="grid gap-3">
            {data.reports.map((r) => (
              <li key={r.id} className="rounded-2xl border-2 border-ink p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Chip tone="bubblegum">{r.reason}</Chip>
                  <span className="text-xs font-bold text-ink-muted">{formatRelative(r.reportedAt, referenceNow)}</span>
                </div>
                <p className="mt-2 font-semibold">{r.target}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <LockedAction>Dismiss</LockedAction>
                  <LockedAction variant="primary">Hide content</LockedAction>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel id="audit" title="Audit log" description="Who did what, and when. Read-only.">
          <ol className="grid gap-3">
            {data.audit.map((entry) => (
              <li key={entry.id} className="flex gap-3 text-sm">
                <time dateTime={entry.at} className="w-16 shrink-0 pt-0.5 text-xs font-bold tabular-nums text-ink-muted">
                  {formatRelative(entry.at, referenceNow)}
                </time>
                <p className="min-w-0">
                  <span className="font-bold">{entry.actor}</span>: {entry.action}
                </p>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </>
  );
}

function UrgentChip() {
  return (
    <Chip tone="bubblegum">
      <Flame className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
      Urgent
    </Chip>
  );
}

function MentorFigure({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <p className="flex flex-col rounded-xl bg-cloud px-3 py-2 md:bg-transparent md:p-0 md:text-right">
      <span className="text-xs font-bold text-ink-muted md:sr-only">{label}</span>
      <span
        className={cn("font-display text-lg font-extrabold tabular-nums", warn && "underline decoration-bubblegum decoration-[3px]")}
      >
        {value}
      </span>
    </p>
  );
}
