import Link from "next/link";
import { BadgeCheck, EyeOff, MessageCircle } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { Rail } from "@/components/ui/rail";
import { VideoCard } from "@/components/cards/video-card";
import { EmptyState, PageIntro, Panel, StatGrid } from "@/components/dashboard/panel";
import { StatusPill, StatusTimeline, StatusTracker } from "@/components/dashboard/status";
import { NotificationList } from "@/components/dashboard/widgets";
import { ActionButton } from "@/components/dashboard/action-button";
import { requireRole } from "@/lib/auth";
import { getCategories, getCategoryMap } from "@/lib/data";
import { MentorApplyForm } from "@/components/mentor/apply-form";
import type { Category, MemberDashboard } from "@/types";
import { getMemberDashboard, requestNow } from "@/lib/data/member";
import { markNotificationsRead, toggleFollow, toggleSavedVideo } from "@/lib/actions/member";
import { formatRelative } from "@/lib/format";

export default async function MemberDashboardPage() {
  const viewer = await requireRole("any", "/dashboard");
  const [data, categoryMap, categories, now] = await Promise.all([
    getMemberDashboard(viewer),
    getCategoryMap(),
    getCategories(),
    requestNow(),
  ]);
  const isMember = viewer.role === "member";
  const active = data.questions.find((q) => q.status !== "published" && q.status !== "closed") ?? data.questions[0];
  const unread = data.notifications.filter((n) => !n.read).length;
  const firstName = data.user.name.trim().split(/\s+/)[0];

  return (
    <>
      <PageIntro
        eyebrow={data.user.handle ? `@${data.user.handle}` : viewer.email}
        title={firstName ? `Hey ${firstName}, here's where your questions are.` : "Here's where your questions are."}
        action={
          <ButtonLink href="/questions/ask" className="w-full sm:w-auto">
            Ask a Question
          </ButtonLink>
        }
      />
      <StatGrid stats={data.stats} />

      {isMember && (data.mentorApplication || data.sectionErrors.application) ? (
        <MentorApplicationPanel
          application={data.mentorApplication}
          error={data.sectionErrors.application}
          categories={categories}
          now={now}
        />
      ) : null}

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel id="questions" title="My questions" description="Every question shows exactly where it is." flush>
          {data.questions.length ? (
            <ul className="divide-y divide-line">
              {data.questions.map((q) => {
                const category = categoryMap[q.categorySlug];
                return (
                  <li key={q.id} className="p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill status={q.status} />
                      {category ? <span className="text-xs text-ink-muted">{category.shortName}</span> : null}
                      {q.anonymous ? (
                        <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                          <EyeOff className="size-3.5" aria-hidden="true" />
                          Anonymous
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-3 text-xs text-ink-muted">
                      {q.code} · {q.subtopic}
                    </p>
                    <h3 className="mt-0.5 text-base font-semibold leading-snug sm:text-lg">
                      {q.status === "published" ? (
                        <Link href={`/questions/${q.slug}`} className="hover:underline">
                          {q.title}
                        </Link>
                      ) : (
                        q.title
                      )}
                    </h3>
                    <StatusTracker status={q.status} className="mt-4" />
                    <p className="mt-3 text-sm text-ink-muted">
                      {q.mentorName ? (
                        <>
                          Mentor: <span className="font-semibold text-ink">{q.mentorName}</span>
                        </>
                      ) : q.status === "closed" ? (
                        "This question is closed."
                      ) : (
                        "Our team is reviewing it and will pick the right mentor."
                      )}
                      <span aria-hidden="true"> · </span>
                      Updated {formatRelative(q.history[q.history.length - 1].at, now)}
                    </p>
                    <Link
                      href={`/dashboard/messages?q=${q.id}`}
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-deep hover:underline"
                    >
                      <MessageCircle className="size-4" aria-hidden="true" />
                      Open chat<span className="sr-only"> about {q.code}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="p-5">
              <EmptyState>
                You haven&apos;t asked anything yet. Ask your first question; you can keep it anonymous.
              </EmptyState>
            </div>
          )}
        </Panel>

        <div className="grid min-w-0 content-start gap-6">
          {active ? (
            <Panel title={`Tracking ${active.code}`} description={active.title}>
              <StatusTimeline history={active.history} />
            </Panel>
          ) : null}

          <Panel
            id="notifications"
            title="Notifications"
            action={
              unread ? (
                <span className="flex items-center gap-2">
                  <Chip tone="cyan">{unread} new</Chip>
                  <ActionButton action={markNotificationsRead.bind(null, undefined)} className="h-8 px-3 text-xs">
                    Mark all read
                  </ActionButton>
                </span>
              ) : null
            }
            flush
          >
            <NotificationList items={data.notifications} now={now} />
          </Panel>
        </div>
      </div>

      <Panel id="saved" title="Saved videos" className="mt-6">
        {data.sectionErrors.saved ? (
          <EmptyState>{data.sectionErrors.saved}</EmptyState>
        ) : data.savedVideos.length ? (
          <Rail
            items={data.savedVideos}
            getKey={(v) => v.id}
            grid="sm:grid-cols-2 lg:grid-cols-3"
            render={(video) => (
              <div className="grid gap-2">
                <VideoCard video={video} category={categoryMap[video.categorySlug]} />
                <ActionButton
                  action={toggleSavedVideo.bind(null, video.id, false)}
                  className="h-8 px-3 text-xs"
                  label={`Remove ${video.title} from saved videos`}
                >
                  Remove
                </ActionButton>
              </div>
            )}
          />
        ) : (
          <EmptyState>
            No saved videos yet. Press Save under any answer video to keep it here.{" "}
            <Link href="/questions" className="font-semibold text-brand-deep underline">
              Browse answers
            </Link>
          </EmptyState>
        )}
      </Panel>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel id="following" title="Mentors you follow">
          {data.sectionErrors.following ? (
            <EmptyState>{data.sectionErrors.following}</EmptyState>
          ) : data.followedMentors.length ? (
            <ul className="grid gap-3">
              {data.followedMentors.map((mentor) => (
                <li key={mentor.id} className="flex flex-wrap items-center gap-3">
                  <Avatar name={mentor.name} tone={mentor.tone} src={mentor.avatarUrl} />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1 truncate text-sm font-semibold">
                      {mentor.name}
                      {mentor.verified ? <BadgeCheck className="size-4 shrink-0 text-brand" aria-label="Verified" /> : null}
                    </p>
                    <p className="truncate text-sm text-ink-muted">{mentor.title}</p>
                  </div>
                  <Link
                    href={`/mentors/${mentor.slug}`}
                    className="shrink-0 rounded-full border border-line px-3 py-2 text-xs font-semibold hover:bg-cloud"
                  >
                    Profile<span className="sr-only">: {mentor.name}</span>
                  </Link>
                  <ActionButton
                    action={toggleFollow.bind(null, mentor.id, false)}
                    className="h-8 px-3 text-xs"
                    label={`Unfollow ${mentor.name}`}
                  >
                    Unfollow
                  </ActionButton>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState>
              You aren&apos;t following any mentors yet.{" "}
              <Link href="/mentors" className="font-semibold text-brand-deep underline">
                Find mentors
              </Link>
            </EmptyState>
          )}
        </Panel>

        <Panel title="Your interests" description="We use these to suggest questions and live sessions.">
          {data.interests.length ? (
            <ul className="flex flex-wrap gap-2">
              {data.interests.map((slug) => {
                const category = categoryMap[slug];
                return category ? (
                  <li key={slug}>
                    <Chip tone={category.tone}>{category.name}</Chip>
                  </li>
                ) : null;
              })}
            </ul>
          ) : (
            <EmptyState>No interests picked yet.</EmptyState>
          )}
        </Panel>
      </div>

      {isMember && !data.mentorApplication && !data.sectionErrors.application ? (
        <Panel
          id="become-a-mentor"
          title="Answer questions as a mentor"
          description="Have the knowledge and experience to answer young people's questions on camera? Apply, and a super admin reviews it."
          className="mt-6"
        >
          <details className="group">
            <summary className="inline-flex cursor-pointer list-none items-center rounded-full border-2 border-ink px-4 py-2 text-sm font-semibold group-open:hidden">
              Apply as a mentor
            </summary>
            <MentorApplyForm categories={categories} />
          </details>
        </Panel>
      ) : null}
    </>
  );
}

const applicationLabel = {
  pending: { label: "Waiting for review", tone: "amber" },
  approved: { label: "Approved", tone: "cyan" },
  rejected: { label: "Not approved", tone: "bubblegum" },
} as const;

/** Where the member's mentor application stands. They stay a member until a super admin approves it. */
function MentorApplicationPanel({
  application: a,
  error,
  categories,
  now,
}: {
  application: MemberDashboard["mentorApplication"];
  error?: string;
  categories: Category[];
  now: Date;
}) {
  if (!a) {
    return (
      <Panel id="mentor-application" title="Your mentor application" className="mt-6">
        <EmptyState>{error}</EmptyState>
      </Panel>
    );
  }
  const status = applicationLabel[a.status];
  return (
    <Panel
      id="mentor-application"
      title="Your mentor application"
      description={`${a.title}, sent ${formatRelative(a.submittedAt, now)}`}
      action={<Chip tone={status.tone}>{status.label}</Chip>}
      className="mt-6"
    >
      {a.status === "pending" ? (
        <p className="max-w-prose text-[0.9375rem] leading-relaxed text-ink-soft">
          A super admin reviews every application. Until then you keep using this member dashboard as usual. You&apos;ll get a
          notification here when it&apos;s decided.
        </p>
      ) : null}
      {a.status === "approved" ? (
        <p className="max-w-prose text-[0.9375rem] leading-relaxed text-ink-soft">
          Your application was approved, but your mentor account is paused right now. Contact the team if you think
          this is a mistake.
        </p>
      ) : null}
      {a.status === "rejected" ? (
        <div className="grid gap-4">
          <p className="max-w-prose text-[0.9375rem] leading-relaxed text-ink-soft">
            Reviewed {a.reviewedAt ? formatRelative(a.reviewedAt, now) : ""}. You can apply again with more detail.
          </p>
          {a.reviewNote ? (
            <p className="max-w-prose rounded-xl bg-cloud px-4 py-3 text-[0.9375rem]">
              <span className="font-semibold">From the review team: </span>
              {a.reviewNote}
            </p>
          ) : null}
          <details className="group">
            <summary className="inline-flex cursor-pointer list-none items-center rounded-full border-2 border-ink px-4 py-2 text-sm font-semibold group-open:hidden">
              Apply again
            </summary>
            <MentorApplyForm categories={categories} submitLabel="Send new application" />
          </details>
        </div>
      ) : null}
    </Panel>
  );
}
