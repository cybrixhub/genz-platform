import Link from "next/link";
import { AlarmClock, BadgeCheck, ExternalLink, Flame, Info, MessageCircle, MessageSquareWarning, Play, Search, ShieldCheck } from "lucide-react";
import type { Category, MentorAssignment, MentorVideo } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { EmptyState, PageIntro, Panel, StatGrid } from "@/components/dashboard/panel";
import { AssignmentPill, VideoFlow, VideoPill } from "@/components/dashboard/status";
import { NotificationList } from "@/components/dashboard/widgets";
import { ActionButton } from "@/components/dashboard/action-button";
import { AssignmentReply, MentorProfileForm, VideoAnswerForm } from "@/components/mentor/forms";
import { requireRole } from "@/lib/auth";
import { getCategoryMap } from "@/lib/data";
import { getMentorDashboard } from "@/lib/data/staff";
import { requestNow } from "@/lib/data/member";
import { markNotificationsRead } from "@/lib/actions/member";
import { reopenVideo } from "@/lib/actions/mentor";
import { formatCount, formatDue, formatDuration, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

const filters = [
  { value: "", label: "All" },
  { value: "pending", label: "New" },
  { value: "accepted", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "declined", label: "Declined" },
] as const;

export default async function MentorPortalPage({ searchParams }: PageProps<"/mentor">) {
  const viewer = await requireRole(["mentor"], "/mentor");
  const [data, categoryMap, now, params] = await Promise.all([getMentorDashboard(viewer), getCategoryMap(), requestNow(), searchParams]);
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const status = typeof params.status === "string" ? params.status : "";
  const q = query.toLowerCase();
  const shown = data.assignments.filter(
    (a) =>
      (!status || a.status === status) &&
      (!q || [a.code, a.title, a.excerpt, a.subtopic].some((s) => s.toLowerCase().includes(q))),
  );
  const incoming = shown.filter((a) => a.status === "pending");
  const working = shown
    .filter((a) => a.status === "accepted")
    .sort((a, b) => (a.dueAt ?? "9999").localeCompare(b.dueAt ?? "9999"));
  const others = shown.filter((a) => a.status !== "pending" && a.status !== "accepted");
  const videoById = new Map(data.videos.map((v) => [v.id, v]));
  const unread = data.notifications.filter((n) => !n.read).length;

  return (
    <>
      <PageIntro
        eyebrow="Mentor portal"
        title={`Welcome back, ${(data.mentor?.name ?? viewer.displayName).split(" ")[0] || "mentor"}.`}
        description="Only the questions assigned to you appear here. Other mentors can't see your work, and you can't see theirs."
      />
      {data.mentor ? null : (
        <p className="mb-6 rounded-xl bg-note p-4 text-sm">
          Your account has the mentor role, but no public profile yet. Ask an admin to create it from the admin dashboard.
        </p>
      )}
      <StatGrid stats={data.stats} />

      <section id="assignments" aria-labelledby="assignments-title" className="mt-10 scroll-mt-40 lg:scroll-mt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="assignments-title" className="text-xl font-bold">
            Assignments
          </h2>
          <form action="/mentor" role="search" className="flex w-full flex-wrap gap-2 sm:w-auto">
            <label className="relative min-w-0 flex-1 sm:w-64">
              <span className="sr-only">Search assignments</span>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Search by code or words"
                className="h-10 w-full rounded-full border border-line bg-paper pl-10 pr-4 text-sm"
              />
            </label>
            <label>
              <span className="sr-only">Status</span>
              <select name="status" defaultValue={status} className="h-10 rounded-full border border-line bg-paper px-3 text-sm">
                {filters.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="h-10 rounded-full bg-brand px-4 text-sm font-semibold text-paper hover:bg-brand-deep">
              Filter
            </button>
          </form>
        </div>

        <div className="mt-5 grid gap-6 xl:grid-cols-2">
          <Panel
            title="New for you"
            description="Accept to start recording, or decline so the admin can reassign."
            action={<Chip tone="amber">{incoming.length} waiting</Chip>}
          >
            {incoming.length ? (
              <ul className="grid gap-3">
                {incoming.map((a) => (
                  <AssignmentCard key={a.id} assignment={a} category={categoryMap[a.categorySlug]} now={now}>
                    <AssignmentReply assignmentId={a.id} code={a.code} />
                  </AssignmentCard>
                ))}
              </ul>
            ) : (
              <EmptyState>{query || status ? "No new assignments match." : "No new assignments. Nice and quiet."}</EmptyState>
            )}
          </Panel>

          <Panel title="In progress" description="Sorted by deadline. Add your YouTube answer and send it for review.">
            {working.length ? (
              <ul className="grid gap-3">
                {working.map((a) => {
                  const video = a.videoId ? videoById.get(a.videoId) : undefined;
                  return (
                    <AssignmentCard key={a.id} assignment={a} category={categoryMap[a.categorySlug]} now={now}>
                      <VideoStep questionId={a.questionId} video={video} />
                    </AssignmentCard>
                  );
                })}
              </ul>
            ) : (
              <EmptyState>{query || status ? "Nothing in progress matches." : "Nothing in progress. Accepted questions show up here."}</EmptyState>
            )}
          </Panel>
        </div>

        {others.length ? (
          <Panel title="Earlier assignments" className="mt-6">
            <ul className="grid gap-3 lg:grid-cols-2">
              {others.map((a) => (
                <AssignmentCard key={a.id} assignment={a} category={categoryMap[a.categorySlug]} now={now} />
              ))}
            </ul>
          </Panel>
        ) : null}
      </section>

      <Panel
        id="videos"
        title="My videos"
        description="Every video is reviewed before it is published. If it needs changes, it comes back with feedback."
        className="mt-6"
      >
        {data.videos.length ? (
          <ul className="grid gap-3 lg:grid-cols-2">
            {data.videos.map((video) => (
              <li key={video.id} className="flex flex-col rounded-xl border border-line p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-ink-muted">{video.code}</p>
                    <h3 className="mt-0.5 text-base font-semibold leading-snug">{video.title}</h3>
                  </div>
                  <VideoPill status={video.status} />
                </div>
                <div className="mt-3">
                  <VideoFlow status={video.status} />
                </div>
                {video.reviewNote ? (
                  <p className="mt-3 flex gap-2 rounded-xl bg-live-soft p-3 text-sm leading-snug">
                    <MessageSquareWarning className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <span>
                      <span className="sr-only">Feedback from the review team: </span>
                      {video.reviewNote}
                    </span>
                  </p>
                ) : null}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4 text-sm text-ink-muted">
                  <span className="flex flex-wrap items-center gap-3">
                    {video.durationSeconds ? (
                      <span className="flex items-center gap-1">
                        <Play className="size-3.5 fill-current" aria-hidden="true" />
                        {formatDuration(video.durationSeconds)}
                      </span>
                    ) : null}
                    {video.status === "published" ? (
                      <Link href={`/questions/${video.questionSlug}`} className="font-semibold text-brand-deep hover:underline">
                        {formatCount(video.views)} views · View answer
                      </Link>
                    ) : null}
                    {video.videoUrl ? (
                      <a href={video.videoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                        YouTube
                      </a>
                    ) : null}
                    <span>Updated {formatRelative(video.updatedAt, now)}</span>
                  </span>
                  {video.status === "rejected" ? (
                    <ActionButton action={reopenVideo.bind(null, video.id)} variant="primary">
                      Edit and resubmit
                    </ActionButton>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState>No videos yet. Accept a question, then add your YouTube answer to it.</EmptyState>
        )}
      </Panel>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel id="performance" title="Your performance" description="Only you and the admin team see these.">
          <dl className="grid grid-cols-2 gap-3">
            {data.performance.map((stat) => (
              <div key={stat.label} className="rounded-xl border border-line bg-cloud p-4">
                <dt className="text-sm font-semibold">{stat.label}</dt>
                <dd className="mt-1 text-3xl font-bold">{stat.value}</dd>
                {stat.hint ? <dd className="text-xs text-ink-muted">{stat.hint}</dd> : null}
              </div>
            ))}
          </dl>
        </Panel>

        <Panel
          id="notifications"
          title="Notifications"
          action={
            unread ? (
              <ActionButton action={markNotificationsRead.bind(null, undefined)} className="h-8 px-3 text-xs">
                Mark all read
              </ActionButton>
            ) : null
          }
          flush
        >
          <NotificationList items={data.notifications} now={now} />
        </Panel>
      </div>

      {data.mentor ? (
        <Panel id="profile" title="Public profile" className="mt-6">
          <div className="flex flex-col gap-5 sm:flex-row">
            <Avatar name={data.mentor.name} tone={data.mentor.tone} size="lg" src={data.mentor.avatarUrl} />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-xl font-semibold">
                {data.mentor.name}
                {data.mentor.verified ? <BadgeCheck className="size-5 text-brand" aria-label="Verified" /> : null}
              </p>
              <p className="text-sm font-semibold text-ink-muted">{data.mentor.title}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {data.mentor.categorySlugs.map((slug) => (
                  <li key={slug}>
                    <Chip tone={categoryMap[slug]?.tone ?? "paper"}>{categoryMap[slug]?.shortName ?? slug}</Chip>
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-muted">
                <ShieldCheck className="size-4" aria-hidden="true" />
                Your title, topics and verification are managed by the admin team.{" "}
                <Link href={`/mentors/${data.mentor.slug}`} className="font-semibold text-brand-deep underline">
                  See your public page
                </Link>
              </p>
              <div className="mt-5">
                <MentorProfileForm
                  profile={{
                    displayName: data.mentor.name,
                    intro: data.mentor.intro,
                    qualifications: data.mentor.qualifications,
                    expertise: data.mentor.expertise,
                    bio: data.bio,
                    avatarUrl: data.mentor.avatarUrl ?? "",
                  }}
                />
              </div>
            </div>
          </div>
        </Panel>
      ) : null}
    </>
  );
}

function VideoStep({ questionId, video }: { questionId: string; video?: MentorVideo }) {
  if (video && video.status !== "draft") {
    return (
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <VideoPill status={video.status} />
        {video.status === "rejected" ? "Changes requested: see My videos." : "With the review team."}
      </p>
    );
  }
  return (
    <details open={!video} className="rounded-xl bg-cloud p-3">
      <summary className="cursor-pointer text-sm font-semibold">{video ? "Edit your draft answer" : "Add your YouTube answer"}</summary>
      <div className="mt-3">
        <VideoAnswerForm
          questionId={questionId}
          video={video ? { id: video.id, title: video.title, description: video.description, videoUrl: video.videoUrl } : undefined}
        />
      </div>
    </details>
  );
}

function AssignmentCard({
  assignment: a,
  category,
  now,
  children,
}: {
  assignment: MentorAssignment;
  category?: Category;
  now: Date;
  children?: React.ReactNode;
}) {
  const due = a.dueAt ? formatDue(a.dueAt, now) : null;
  return (
    <li className="rounded-xl border border-line p-4">
      <div className="flex flex-wrap items-center gap-2">
        <AssignmentPill status={a.status} />
        {a.priority === "urgent" ? (
          <Chip tone="bubblegum">
            <Flame className="size-3.5" aria-hidden="true" />
            Urgent
          </Chip>
        ) : null}
        {due && (a.status === "pending" || a.status === "accepted") ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 text-xs font-semibold",
              due.overdue ? "text-live underline decoration-live decoration-2" : due.soon ? "text-ink" : "text-ink-muted",
            )}
          >
            <AlarmClock className="size-3.5" aria-hidden="true" />
            {due.label}
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-xs text-ink-muted">
        {a.code} · {category?.shortName} · {a.subtopic}
      </p>
      <h3 className="mt-0.5 text-base font-semibold leading-snug">{a.title}</h3>
      {a.excerpt ? <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink-soft">{a.excerpt}</p> : null}
      {a.adminNote ? (
        <p className="mt-3 flex gap-2 rounded-xl bg-note p-3 text-sm leading-snug">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            <span className="sr-only">Note from the admin: </span>
            {a.adminNote}
          </span>
        </p>
      ) : null}
      {a.status === "pending" || a.status === "accepted" ? (
        <Link
          href={`/mentor/messages?q=${a.questionId}`}
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-deep hover:underline"
        >
          <MessageCircle className="size-4" aria-hidden="true" />
          Chat<span className="sr-only"> about {a.code}</span>
        </Link>
      ) : null}
      {children ? <div className="mt-4">{children}</div> : null}
    </li>
  );
}
