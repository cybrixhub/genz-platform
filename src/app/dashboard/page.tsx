import Link from "next/link";
import { BadgeCheck, EyeOff } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { Rail } from "@/components/ui/rail";
import { VideoCard } from "@/components/cards/video-card";
import { PageIntro, Panel, StatGrid } from "@/components/dashboard/panel";
import { StatusPill, StatusTimeline, StatusTracker } from "@/components/dashboard/status";
import { NotificationList } from "@/components/dashboard/widgets";
import { getCategoryMap, getMemberDashboard, referenceNow } from "@/lib/data";
import { formatRelative } from "@/lib/format";

export default async function MemberDashboardPage() {
  const [data, categoryMap] = await Promise.all([getMemberDashboard(), getCategoryMap()]);
  const active = data.questions.find((q) => q.status !== "published" && q.history.length > 1) ?? data.questions[0];
  const unread = data.notifications.filter((n) => !n.read).length;

  return (
    <>
      <PageIntro
        eyebrow={`@${data.user.handle}`}
        title={`Hey ${data.user.name.split(" ")[0]}, here's where your questions are.`}
        action={
          <ButtonLink href="/questions/ask" className="w-full sm:w-auto">
            Ask a Question
          </ButtonLink>
        }
      />
      <StatGrid stats={data.stats} />

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel id="questions" title="My questions" description="Every question shows exactly where it is.">
          <ul className="grid gap-3">
            {data.questions.map((q) => {
              const category = categoryMap[q.categorySlug];
              return (
                <li key={q.id} className="rounded-2xl border-2 border-ink p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill status={q.status} />
                    {category ? <Chip tone={category.tone}>{category.shortName}</Chip> : null}
                    {q.anonymous ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-ink-muted">
                        <EyeOff className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
                        Anonymous
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-3 text-xs font-bold text-ink-muted">
                    {q.code} · {q.subtopic}
                  </p>
                  <h3 className="mt-0.5 font-display text-base font-extrabold leading-snug tracking-[-0.02em] sm:text-lg">
                    {q.title}
                  </h3>
                  <StatusTracker status={q.status} className="mt-4" />
                  <p className="mt-3 text-sm text-ink-muted">
                    {q.mentorName ? (
                      <>
                        Mentor: <span className="font-bold text-ink">{q.mentorName}</span>
                      </>
                    ) : (
                      "Our team is reviewing it and will pick the right mentor."
                    )}
                    <span aria-hidden="true"> · </span>
                    Updated {formatRelative(q.history[q.history.length - 1].at, referenceNow)}
                  </p>
                </li>
              );
            })}
          </ul>
        </Panel>

        <div className="grid min-w-0 content-start gap-6">
          <Panel title={`Tracking ${active.code}`} description={active.title}>
            <StatusTimeline history={active.history} />
          </Panel>

          <Panel
            id="notifications"
            title="Notifications"
            action={unread ? <Chip tone="violet">{unread} new</Chip> : null}
          >
            <NotificationList items={data.notifications} now={referenceNow} />
          </Panel>
        </div>
      </div>

      <Panel id="saved" title="Saved videos" className="mt-6">
        <Rail
          items={data.savedVideos}
          getKey={(v) => v.id}
          grid="sm:grid-cols-2 lg:grid-cols-3"
          render={(video) => <VideoCard video={video} category={categoryMap[video.categorySlug]} />}
        />
      </Panel>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel id="following" title="Mentors you follow">
          <ul className="grid gap-3">
            {data.followedMentors.map((mentor) => (
              <li key={mentor.id} className="flex items-center gap-3">
                <Avatar name={mentor.name} tone={mentor.tone} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1 truncate font-display text-sm font-extrabold">
                    {mentor.name}
                    {mentor.verified ? (
                      <BadgeCheck className="size-4 shrink-0 text-violet" strokeWidth={2.75} aria-label="Verified" />
                    ) : null}
                  </p>
                  <p className="truncate text-sm text-ink-muted">{mentor.title}</p>
                </div>
                <Link
                  href={`/mentors#${mentor.slug}`}
                  className="shrink-0 rounded-xl border-2 border-ink px-3 py-2 font-display text-xs font-bold hover:bg-cloud"
                >
                  Profile<span className="sr-only">: {mentor.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Your interests" description="We use these to suggest questions and live sessions.">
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
        </Panel>
      </div>
    </>
  );
}
