import Link from "next/link";
import Image from "next/image";
import { AlarmClock, BadgeCheck, ExternalLink, EyeOff, Flame, MessageCircle, Play, UserRound } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { EmptyState, PageIntro, Panel, StatGrid } from "@/components/dashboard/panel";
import { AssignmentPill, StatusPill, VideoPill } from "@/components/dashboard/status";
import { BarList } from "@/components/dashboard/widgets";
import { ActionButton } from "@/components/dashboard/action-button";
import { ApplicationReview, AssignForm, VideoReview } from "@/components/admin/forms";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { getCategoryMap } from "@/lib/data";
import { getAdminDashboard } from "@/lib/data/staff";
import { requestNow } from "@/lib/data/member";
import { cancelAssignment, resolveReport, setMentorActive, setMentorListing, updateQuestion } from "@/lib/actions/admin";
import { questionStatus } from "@/lib/status";
import { youtubeThumbnail } from "@/lib/youtube";
import { formatDue, formatDuration, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { MentorApplicationItem } from "@/types";

export default async function AdminPage() {
  const viewer = await requireRole([...ADMIN_ROLES], "/admin");
  const [data, categoryMap, now] = await Promise.all([getAdminDashboard(viewer), getCategoryMap(), requestNow()]);
  const pendingApplications = data.applications.filter((a) => a.status === "pending");
  const reviewedApplications = data.applications.filter((a) => a.status !== "pending");

  return (
    <>
      <PageIntro
        eyebrow="Admin dashboard"
        title="Platform at a glance."
        description="Review questions, assign mentors, approve videos and keep the community safe. Every action here is written to the audit log."
      />
      <StatGrid stats={data.stats} columns="lg:grid-cols-3 2xl:grid-cols-6" />

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Questions by status" description="Everything not yet published or closed.">
          {data.byStatus.length ? (
            <BarList
              label="Questions by status"
              unit="questions"
              rows={data.byStatus.map((r) => ({ key: r.status, label: questionStatus[r.status].label, value: r.count }))}
            />
          ) : (
            <EmptyState>No open questions.</EmptyState>
          )}
        </Panel>
        <Panel title="Questions by topic" description="All time.">
          {data.byCategory.length ? (
            <BarList
              label="Questions by topic"
              unit="questions"
              rows={data.byCategory.map((r) => ({
                key: r.categorySlug,
                label: categoryMap[r.categorySlug]?.name ?? r.categorySlug,
                value: r.count,
              }))}
            />
          ) : (
            <EmptyState>No questions yet.</EmptyState>
          )}
        </Panel>
      </div>

      <Panel
        id="review"
        title="Question review queue"
        description="New questions wait here until an admin reviews and assigns them. Urgent first, then oldest."
        className="mt-6"
        flush
      >
        {data.reviewQueue.length ? (
          <ul className="divide-y divide-line">
            {data.reviewQueue.map((q) => {
              const category = categoryMap[q.categorySlug];
              return (
                <li key={q.id} className="grid gap-4 p-5 lg:grid-cols-[minmax(0,1fr)_24rem]">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill status={q.status} />
                      {q.priority === "urgent" ? <UrgentChip /> : null}
                      {q.isPublic ? <Chip tone="cyan">Public</Chip> : <Chip>Private</Chip>}
                      {category ? <span className="text-xs text-ink-muted">{category.shortName}</span> : null}
                    </div>
                    <p className="mt-2.5 text-xs text-ink-muted">
                      {q.code} · {q.subtopic} · {formatRelative(q.askedAt, now)}
                    </p>
                    <h3 className="mt-0.5 text-base font-semibold leading-snug">{q.title}</h3>
                    {q.excerpt ? <p className="mt-1.5 line-clamp-3 text-sm text-ink-soft">{q.excerpt}</p> : null}
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        {q.askedBy ? <UserRound className="size-3.5" aria-hidden="true" /> : <EyeOff className="size-3.5" aria-hidden="true" />}
                        {q.askedBy ?? "Anonymous asker"}
                      </span>
                      {q.preferredMentor ? <span>Prefers {q.preferredMentor}</span> : null}
                      <Link href={`/admin/messages?q=${q.id}`} className="inline-flex items-center gap-1 font-semibold text-brand-deep hover:underline">
                        <MessageCircle className="size-3.5" aria-hidden="true" />
                        Chat
                      </Link>
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {q.status === "submitted" ? (
                        <ActionButton action={updateQuestion.bind(null, { questionId: q.id, status: "under_review" })} className="h-9 px-3">
                          Mark under review
                        </ActionButton>
                      ) : null}
                      <ActionButton action={updateQuestion.bind(null, { questionId: q.id, isPublic: !q.isPublic })} className="h-9 px-3">
                        {q.isPublic ? "Make private" : "Make public"}
                      </ActionButton>
                      <ActionButton
                        action={updateQuestion.bind(null, { questionId: q.id, priority: q.priority === "urgent" ? "normal" : "urgent" })}
                        className="h-9 px-3"
                      >
                        {q.priority === "urgent" ? "Not urgent" : "Mark urgent"}
                      </ActionButton>
                      <ActionButton
                        action={updateQuestion.bind(null, { questionId: q.id, status: "closed" })}
                        variant="danger"
                        className="h-9 px-3"
                        confirm={`Close ${q.code}? The asker is notified and it leaves the queue.`}
                      >
                        Close
                      </ActionButton>
                    </div>
                  </div>
                  <div className="rounded-xl bg-cloud p-3">
                    <p className="mb-2 text-sm font-semibold">Assign a mentor</p>
                    <AssignForm questionId={q.id} categorySlug={q.categorySlug} mentors={data.mentorOptions.filter((m) => m.listed)} />
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="p-5">
            <EmptyState>The queue is empty. New questions appear here as soon as they are asked.</EmptyState>
          </div>
        )}
      </Panel>

      <Panel
        id="assignments"
        title="Assignments in flight"
        description="A question can go to several mentors. Missed deadlines are highlighted."
        className="mt-6"
      >
        {data.assignments.length ? (
          <ul className="grid gap-3 md:grid-cols-2">
            {data.assignments.map((a) => {
              const due = a.dueAt ? formatDue(a.dueAt, now) : null;
              return (
                <li key={a.id} className={cn("flex flex-col rounded-xl border border-line p-4", due?.overdue && "bg-live-soft")}>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill status={a.status} />
                    <span className="text-xs text-ink-muted">{a.code}</span>
                    {a.priority === "urgent" ? <UrgentChip /> : null}
                    {due ? (
                      <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold">
                        <AlarmClock className="size-3.5" aria-hidden="true" />
                        {due.label}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="mt-2 text-base font-semibold leading-snug">{a.title}</h3>
                  <ul className="mt-3 grid gap-2">
                    {a.mentors.map((m) => (
                      <li key={m.assignmentId} className="grid gap-1 text-sm">
                        <span className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                          {m.name}
                          <span className="flex items-center gap-2">
                            <AssignmentPill status={m.status} />
                            {m.status === "pending" || m.status === "accepted" ? (
                              <ActionButton
                                action={cancelAssignment.bind(null, m.assignmentId)}
                                variant="danger"
                                className="h-8 px-3 text-xs"
                                confirm={`Cancel ${m.name}'s assignment on ${a.code}?`}
                                label={`Cancel ${m.name}'s assignment`}
                              >
                                Cancel
                              </ActionButton>
                            ) : null}
                          </span>
                        </span>
                        {m.declineReason ? <span className="text-xs text-ink-muted">Declined: {m.declineReason}</span> : null}
                      </li>
                    ))}
                  </ul>
                  <details className="mt-auto pt-4">
                    <summary className="cursor-pointer text-sm font-semibold text-brand-deep">Add another mentor</summary>
                    <div className="mt-3">
                      <AssignForm
                        questionId={a.id}
                        categorySlug=""
                        mentors={data.mentorOptions.filter((o) => o.listed)}
                        exclude={a.mentors.map((m) => m.mentorId)}
                      />
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState>No assignments in progress.</EmptyState>
        )}
      </Panel>

      <Panel
        id="videos"
        title="Video review"
        description="Start review, approve, then publish. Publishing puts the answer on the question page, the mentor's profile and the homepage."
        className="mt-6"
        flush
      >
        {data.videoQueue.length ? (
          <ul className="divide-y divide-line">
            {data.videoQueue.map((v) => (
              <li key={v.id} className="grid gap-4 p-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
                <div className="flex min-w-0 gap-4">
                  {v.youtubeId ? (
                    <a
                      href={v.videoUrl ?? "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="relative hidden aspect-video w-40 shrink-0 overflow-hidden rounded-xl bg-wall sm:block"
                    >
                      <Image src={youtubeThumbnail(v.youtubeId)} alt="" fill unoptimized sizes="160px" className="object-cover" />
                      <span className="sr-only">Watch {v.title} on YouTube (opens a new tab)</span>
                    </a>
                  ) : (
                    <span aria-hidden="true" className="hidden size-14 shrink-0 items-center justify-center rounded-xl bg-wall text-ink-soft sm:inline-flex">
                      <Play className="ml-0.5 size-5 fill-current" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <VideoPill status={v.status} />
                      <span className="text-xs text-ink-muted">
                        {v.code}
                        {v.durationSeconds ? ` · ${formatDuration(v.durationSeconds)}` : ""} · {formatRelative(v.submittedAt, now)}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-semibold leading-snug">{v.title}</h3>
                    <p className="text-sm text-ink-muted">
                      by {v.mentorName} · answers “{v.questionTitle}”
                    </p>
                    {v.description ? <p className="mt-1.5 line-clamp-3 text-sm text-ink-soft">{v.description}</p> : null}
                    {v.videoUrl ? (
                      <a href={v.videoUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand-deep hover:underline">
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                        Watch on YouTube
                      </a>
                    ) : null}
                    {!v.youtubeId ? <p className="mt-1 text-xs font-semibold text-rose-deep">This link isn&apos;t a YouTube video, so it can&apos;t be embedded.</p> : null}
                  </div>
                </div>
                <VideoReview videoId={v.id} status={v.status as "submitted" | "under_review" | "approved"} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-5">
            <EmptyState>No videos waiting for review.</EmptyState>
          </div>
        )}
      </Panel>

      <Panel
        id="mentors"
        title="Mentors"
        description="Verification, listing, current load and reply speed."
        className="mt-6"
        flush
      >
        {data.mentors.length ? (
          <ul className="divide-y divide-line">
            {data.mentors.map((m) => (
              <li key={m.id} className="grid gap-3 p-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={m.name} tone={m.tone} />
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-1 text-sm font-semibold">
                      <Link href={`/mentors/${m.slug}`} className="hover:underline">
                        {m.name}
                      </Link>
                      {m.verified ? <BadgeCheck className="size-4 shrink-0 text-brand" aria-label="Verified" /> : <Chip tone="amber">Unverified</Chip>}
                      {m.isActive ? (m.listed ? null : <Chip>Hidden</Chip>) : <Chip tone="amber">Deactivated</Chip>}
                    </p>
                    <p className="truncate text-sm text-ink-muted">{m.title}</p>
                    <p className="mt-1 text-xs text-ink-muted">
                      {m.active} active · {m.published} published · {m.avgResponseHours === null ? "no replies yet" : `replies in ${m.avgResponseHours}h on average`}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 md:justify-end">
                  {m.isActive ? (
                    <>
                      <ActionButton action={setMentorListing.bind(null, m.id, { verified: !m.verified })} className="h-9 px-3">
                        {m.verified ? "Remove verification" : "Verify"}
                      </ActionButton>
                      <ActionButton action={setMentorListing.bind(null, m.id, { listed: !m.listed })} className="h-9 px-3">
                        {m.listed ? "Hide from directory" : "List in directory"}
                      </ActionButton>
                    </>
                  ) : null}
                  {data.canReviewApplications ? (
                    m.isActive ? (
                      <ActionButton
                        action={setMentorActive.bind(null, m.id, false)}
                        variant="danger"
                        confirm={`Deactivate ${m.name}? They lose the mentor portal, leave the directory and their open assignments are cancelled. Their published answers and history stay.`}
                        className="h-9 px-3"
                      >
                        Deactivate
                      </ActionButton>
                    ) : (
                      <ActionButton action={setMentorActive.bind(null, m.id, true)} variant="primary" className="h-9 px-3">
                        Reactivate
                      </ActionButton>
                    )
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-5">
            <EmptyState>No mentors yet. Mentors join by applying at sign-up; approve an application below.</EmptyState>
          </div>
        )}
      </Panel>

      <Panel
        id="applications"
        title="Mentor applications"
        description="The only way to become a mentor. Approving gives the mentor role and a listed profile; rejecting keeps the account a member."
        action={data.canReviewApplications ? <Chip tone="bubblegum">{pendingApplications.length} pending</Chip> : null}
        className="mt-6"
        flush
      >
        {!data.canReviewApplications ? (
          <div className="p-5">
            <EmptyState>Only a super admin reviews mentor applications.</EmptyState>
          </div>
        ) : (
          <>
            {pendingApplications.length ? (
              <ul className="divide-y divide-line">
                {pendingApplications.map((a) => (
                  <li key={a.id} className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
                    <ApplicationDetails application={a} categoryMap={categoryMap} now={now} />
                    <ApplicationReview applicationId={a.id} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-5">
                <EmptyState>No applications waiting. New ones appear here and in your notifications.</EmptyState>
              </div>
            )}
            {reviewedApplications.length ? (
              <div className="border-t border-line p-5">
                <h3 className="text-base font-semibold">History</h3>
                <ul className="mt-3 grid gap-2">
                  {reviewedApplications.map((a) => (
                    <li key={a.id}>
                      <details className="group rounded-2xl border border-line">
                        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-sm">
                          <span className="font-semibold">{a.applicantName}</span>
                          <span className="min-w-0 flex-1 truncate text-ink-muted">{a.title}</span>
                          <Chip tone={a.status === "approved" ? "cyan" : "bubblegum"}>{a.status === "approved" ? "Approved" : "Rejected"}</Chip>
                          <span className="text-xs text-ink-muted">
                            {a.reviewerName ? `by ${a.reviewerName}, ` : ""}
                            {a.reviewedAt ? formatRelative(a.reviewedAt, now) : ""}
                          </span>
                        </summary>
                        <div className="border-t border-line p-4">
                          <ApplicationDetails application={a} categoryMap={categoryMap} now={now} />
                          {a.reviewNote ? (
                            <p className="mt-3 rounded-xl bg-cloud px-3 py-2 text-sm">
                              <span className="font-semibold">Note to applicant: </span>
                              {a.reviewNote}
                            </p>
                          ) : null}
                        </div>
                      </details>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        )}
      </Panel>

      <Panel id="members" title="Accounts" description="The newest 100 sign-ups. Roles change only through the audited role function." className="mt-6" flush>
        {data.members.length ? (
          <ul className="divide-y divide-line">
            {data.members.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <Avatar name={m.name || null} tone={m.tone} size="xs" />
                <span className="min-w-0 flex-1 text-sm">
                  <span className="font-semibold">{m.name || "Unnamed"}</span>
                  {m.handle ? <span className="text-ink-muted"> @{m.handle}</span> : null}
                </span>
                <Chip tone={m.role === "member" ? "paper" : "violet"}>{m.role.replace("_", " ")}</Chip>
                {m.onboarded ? null : <Chip tone="amber">Setup not finished</Chip>}
                <span className="text-xs text-ink-muted">joined {formatRelative(m.joinedAt, now)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-5">
            <EmptyState>No accounts yet.</EmptyState>
          </div>
        )}
      </Panel>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel id="reports" title="Reports" description="Flagged by the community." action={<Chip tone="bubblegum">{data.reports.length} open</Chip>}>
          {data.reports.length ? (
            <ul className="grid gap-3">
              {data.reports.map((r) => (
                <li key={r.id} className="rounded-xl border border-line p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Chip tone="bubblegum">{r.reason}</Chip>
                    <span className="text-xs text-ink-muted">{formatRelative(r.reportedAt, now)}</span>
                  </div>
                  <p className="mt-2 font-semibold">{r.target}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <ActionButton action={resolveReport.bind(null, r.id, "dismissed")}>Dismiss</ActionButton>
                    <ActionButton action={resolveReport.bind(null, r.id, "actioned")} variant="primary">
                      Mark handled
                    </ActionButton>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState>No open reports.</EmptyState>
          )}
        </Panel>

        <Panel id="audit" title="Audit log" description="Who did what, and when. Read-only.">
          {data.audit.length ? (
            <ol className="grid gap-3">
              {data.audit.map((entry) => (
                <li key={entry.id} className="flex gap-3 text-sm">
                  <time dateTime={entry.at} className="w-16 shrink-0 pt-0.5 text-xs font-semibold tabular-nums text-ink-muted">
                    {formatRelative(entry.at, now)}
                  </time>
                  <p className="min-w-0">
                    <span className="font-semibold">{entry.actor}</span>: {entry.action}
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState>Nothing recorded yet.</EmptyState>
          )}
        </Panel>
      </div>
    </>
  );
}

function UrgentChip() {
  return (
    <Chip tone="bubblegum">
      <Flame className="size-3.5" aria-hidden="true" />
      Urgent
    </Chip>
  );
}

/** Everything an applicant sent: who they are, how to reach them, what they know and where they publish. */
function ApplicationDetails({
  application: a,
  categoryMap,
  now,
}: {
  application: MentorApplicationItem;
  categoryMap: Awaited<ReturnType<typeof getCategoryMap>>;
  now: Date;
}) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-3">
        <Avatar name={a.applicantName} tone={a.applicantTone} />
        <div className="min-w-0">
          <p className="font-semibold">
            {a.applicantName}
            {a.applicantHandle ? <span className="font-normal text-ink-muted"> @{a.applicantHandle}</span> : null}
          </p>
          <p className="text-sm text-ink-muted">
            {a.email ? (
              <a href={`mailto:${a.email}`} className="underline">
                {a.email}
              </a>
            ) : (
              "No email on file"
            )}{" "}
            · applied {formatRelative(a.submittedAt, now)}
          </p>
        </div>
      </div>
      <dl className="mt-4 grid gap-3 text-sm">
        <div>
          <dt className="font-semibold">Title and expertise</dt>
          <dd className="text-ink-soft">{a.title}</dd>
        </div>
        <div>
          <dt className="font-semibold">Qualifications</dt>
          <dd className="text-ink-soft">{a.qualifications}</dd>
        </div>
        <div>
          <dt className="font-semibold">Introduction</dt>
          <dd className="whitespace-pre-line text-ink-soft">{a.statement}</dd>
        </div>
        <div>
          <dt className="font-semibold">Topics</dt>
          <dd>
            <ul className="mt-1 flex flex-wrap gap-2">
              {a.categorySlugs.map((s) => (
                <li key={s}>
                  <Chip tone={categoryMap[s]?.tone ?? "paper"}>{categoryMap[s]?.shortName ?? s}</Chip>
                </li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Social and profile links</dt>
          <dd>
            {a.socials.length ? (
              <ul className="mt-1 grid gap-1">
                {a.socials.map((l) => (
                  <li key={l.url} className="flex min-w-0 gap-2">
                    <span className="w-20 shrink-0 text-ink-muted">{l.label}</span>
                    <a href={l.url} target="_blank" rel="noreferrer nofollow" className="inline-flex min-w-0 items-center gap-1 text-brand-deep underline">
                      <span className="truncate">{l.url}</span>
                      <ExternalLink className="size-3.5 shrink-0" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <span className="text-ink-muted">None given</span>
            )}
          </dd>
        </div>
      </dl>
    </div>
  );
}
