import { AlarmClock, BadgeCheck, Flame, Info, MessageSquareWarning, Play, ShieldCheck } from "lucide-react";
import type { Category, MentorAssignment } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { PageIntro, Panel, StatGrid, EmptyState } from "@/components/dashboard/panel";
import { AssignmentPill, VideoFlow, VideoPill } from "@/components/dashboard/status";
import { LockedAction, NotificationList } from "@/components/dashboard/widgets";
import { getCategoryMap, getMentorDashboard, referenceNow } from "@/lib/data";
import { formatCount, formatDue, formatDuration, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

export default async function MentorPortalPage() {
  const [data, categoryMap] = await Promise.all([getMentorDashboard(), getCategoryMap()]);
  const incoming = data.assignments.filter((a) => a.status === "pending");
  const working = data.assignments
    .filter((a) => a.status === "accepted")
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt));

  return (
    <>
      <PageIntro
        eyebrow="Mentor portal"
        title={`Welcome back, ${data.mentor.name}.`}
        description="Only the questions assigned to you appear here. Other mentors can't see your work, and you can't see theirs."
      />
      <StatGrid stats={data.stats} />

      <section id="assignments" aria-labelledby="assignments-title" className="mt-10 scroll-mt-40 lg:scroll-mt-8">
        <h2 id="assignments-title" className="text-2xl font-black tracking-[-0.04em] sm:text-3xl">
          Assignments
        </h2>

        <div className="mt-5 grid gap-6 xl:grid-cols-2">
          <Panel
            title="New for you"
            description="Accept to start recording, or decline so the admin can reassign."
            action={<Chip tone="amber">{incoming.length} waiting</Chip>}
          >
            {incoming.length ? (
              <ul className="grid gap-3">
                {incoming.map((a) => (
                  <AssignmentCard key={a.id} assignment={a} category={categoryMap[a.categorySlug]}>
                    <div className="flex flex-wrap gap-2">
                      <LockedAction variant="primary">Accept</LockedAction>
                      <LockedAction>Decline</LockedAction>
                    </div>
                  </AssignmentCard>
                ))}
              </ul>
            ) : (
              <EmptyState>No new assignments. Nice and quiet.</EmptyState>
            )}
          </Panel>

          <Panel title="In progress" description="Sorted by deadline.">
            <ul className="grid gap-3">
              {working.map((a) => (
                <AssignmentCard key={a.id} assignment={a} category={categoryMap[a.categorySlug]}>
                  <LockedAction variant="amber">Record answer</LockedAction>
                </AssignmentCard>
              ))}
            </ul>
          </Panel>
        </div>
      </section>

      <Panel
        id="videos"
        title="My videos"
        description="Draft → submitted → under review → approved → published. Rejected videos come back with feedback."
        className="mt-6"
      >
        <ul className="grid gap-3 lg:grid-cols-2">
          {data.videos.map((video) => (
            <li key={video.id} className="flex flex-col rounded-2xl border-2 border-ink p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-ink-muted">{video.code}</p>
                  <h3 className="mt-0.5 font-display text-base font-extrabold leading-snug tracking-[-0.02em]">
                    {video.title}
                  </h3>
                </div>
                <VideoPill status={video.status} />
              </div>

              <div className="mt-3">
                <VideoFlow status={video.status} />
              </div>

              {video.reviewNote ? (
                <p className="mt-3 flex gap-2 rounded-xl border-2 border-ink bg-blush p-3 text-sm font-semibold leading-snug">
                  <MessageSquareWarning className="mt-0.5 size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                  <span>
                    <span className="sr-only">Feedback from the review team: </span>
                    {video.reviewNote}
                  </span>
                </p>
              ) : null}

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4 text-sm text-ink-muted">
                <span className="flex items-center gap-3">
                  {video.durationSeconds ? (
                    <span className="flex items-center gap-1">
                      <Play className="size-3.5 fill-current" aria-hidden="true" />
                      {formatDuration(video.durationSeconds)}
                    </span>
                  ) : (
                    <span>No video yet</span>
                  )}
                  {video.status === "published" ? <span>{formatCount(video.views)} views</span> : null}
                  <span>Updated {formatRelative(video.updatedAt, referenceNow)}</span>
                </span>
                {video.status === "draft" ? <LockedAction variant="primary">Submit for review</LockedAction> : null}
                {video.status === "rejected" ? <LockedAction variant="primary">Fix and resubmit</LockedAction> : null}
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel id="performance" title="Your performance" description="Only you and the admin team see these.">
          <dl className="grid grid-cols-2 gap-3">
            {data.performance.map((stat) => (
              <div key={stat.label} className="rounded-2xl border-2 border-ink bg-cloud p-4">
                <dt className="text-sm font-bold">{stat.label}</dt>
                <dd className="mt-1 font-display text-3xl font-black tracking-[-0.05em]">{stat.value}</dd>
                {stat.hint ? <dd className="text-xs font-semibold text-ink-muted">{stat.hint}</dd> : null}
              </div>
            ))}
          </dl>
        </Panel>

        <Panel id="notifications" title="Notifications">
          <NotificationList items={data.notifications} now={referenceNow} />
        </Panel>
      </div>

      <Panel id="profile" title="Public profile" className="mt-6" action={<LockedAction>Edit profile</LockedAction>}>
        <div className="flex flex-col gap-5 sm:flex-row">
          <Avatar name={data.mentor.name} tone={data.mentor.tone} size="lg" />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-display text-xl font-extrabold">
              {data.mentor.name}
              {data.mentor.verified ? (
                <BadgeCheck className="size-5 text-violet" strokeWidth={2.75} aria-label="Verified" />
              ) : null}
            </p>
            <p className="text-sm font-semibold text-ink-muted">{data.mentor.title}</p>
            <p className="mt-3 max-w-2xl text-ink-soft">{data.mentor.intro}</p>
            <p className="mt-2 text-sm font-semibold">{data.mentor.qualifications}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {data.mentor.categorySlugs.map((slug) => (
                <li key={slug}>
                  <Chip tone={categoryMap[slug]?.tone ?? "paper"}>{categoryMap[slug]?.shortName}</Chip>
                </li>
              ))}
              {data.mentor.expertise.map((item) => (
                <li key={item}>
                  <Chip>{item}</Chip>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
              <ShieldCheck className="size-4" strokeWidth={2.5} aria-hidden="true" />
              Your title and verification are managed by the admin team.
            </p>
          </div>
        </div>
      </Panel>
    </>
  );
}

function AssignmentCard({
  assignment: a,
  category,
  children,
}: {
  assignment: MentorAssignment;
  category?: Category;
  children: React.ReactNode;
}) {
  const due = formatDue(a.dueAt, referenceNow);
  return (
    <li className="rounded-2xl border-2 border-ink p-4">
      <div className="flex flex-wrap items-center gap-2">
        <AssignmentPill status={a.status} />
        {a.priority === "urgent" ? (
          <Chip tone="bubblegum">
            <Flame className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
            Urgent
          </Chip>
        ) : null}
        <span
          className={cn(
            "inline-flex items-center gap-1 text-xs font-bold",
            due.overdue ? "text-ink underline decoration-bubblegum decoration-[3px]" : due.soon ? "text-ink" : "text-ink-muted",
          )}
        >
          <AlarmClock className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
          {due.label}
        </span>
      </div>
      <p className="mt-3 text-xs font-bold text-ink-muted">
        {a.code} · {category?.shortName} · {a.subtopic}
      </p>
      <h3 className="mt-0.5 font-display text-base font-extrabold leading-snug tracking-[-0.02em]">{a.title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{a.excerpt}</p>
      {a.adminNote ? (
        <p className="mt-3 flex gap-2 rounded-xl bg-sky p-3 text-sm font-semibold leading-snug">
          <Info className="mt-0.5 size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
          <span>
            <span className="sr-only">Note from the admin: </span>
            {a.adminNote}
          </span>
        </p>
      ) : null}
      <div className="mt-4">{children}</div>
    </li>
  );
}
