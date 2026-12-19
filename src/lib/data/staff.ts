/**
 * Admin and mentor dashboards. Every query runs as the signed-in user: Row Level
 * Security gives admins everything and mentors only their own assignments and videos.
 * The real author of a question is never selected (author_id isn't granted).
 */
import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Viewer } from "@/lib/auth";
import { youtubeId } from "@/lib/youtube";
import { getDashboardUser, getNotifications } from "./member";
import type {
  AdminDashboard,
  AssignmentStatus,
  AssignmentTrack,
  MentorDashboard,
  MentorAssignment,
  MentorVideo,
  Priority,
  QuestionStatus,
  Tone,
  UserRole,
  VideoStatus,
} from "@/types";

function fail(what: string, error: { message: string }): never {
  throw new Error(`Couldn't load ${what}: ${error.message}`);
}

const OPEN: QuestionStatus[] = ["submitted", "under_review", "assigned", "accepted", "in_progress", "answer_submitted", "admin_review"];

function hoursBetween(from: string, to: string) {
  return (new Date(to).getTime() - new Date(from).getTime()) / 3_600_000;
}

export async function getAdminDashboard(viewer: Viewer): Promise<AdminDashboard> {
  const supabase = await createClient();

  const [user, questions, feed, assignments, videos, mentors, applications, members, memberCount, reports, audit] =
    await Promise.all([
      getDashboardUser(viewer),
      supabase
        .from("questions")
        .select("id, code, title, body, status, priority, due_at, is_public, created_at, preferred_mentor_id, categories(slug)")
        .order("created_at", { ascending: false })
        .limit(500),
      supabase.from("question_feed").select("id, subtopic, asked_by").limit(500),
      supabase
        .from("question_assignments")
        .select("id, question_id, mentor_id, status, decline_reason, due_at, created_at, responded_at, mentor_profiles(profiles!mentor_profiles_profile_id_fkey(display_name))")
        .order("created_at"),
      supabase
        .from("video_answers")
        .select("id, title, description, video_url, status, duration_seconds, submitted_at, updated_at, mentor_id, questions(code, title), mentor_profiles(profiles!mentor_profiles_profile_id_fkey(display_name))")
        .order("updated_at", { ascending: false }),
      supabase
        .from("mentor_profiles")
        .select("profile_id, slug, title, verified, is_listed, profiles!mentor_profiles_profile_id_fkey(display_name, tone, role), mentor_categories(categories(slug))")
        .order("created_at"),
      supabase
        .from("mentor_applications")
        .select(
          "id, title, qualifications, statement, links, category_ids, status, review_note, reviewed_at, created_at, email, youtube_url, instagram_url, facebook_url, tiktok_url, other_url, applicant:profiles!mentor_applications_applicant_id_fkey(display_name, handle, tone, role), reviewer:profiles!mentor_applications_reviewed_by_fkey(display_name)",
        )
        .order("created_at", { ascending: false })
        .limit(200),
      supabase
        .from("profiles")
        .select("id, display_name, handle, role, tone, created_at, onboarded_at")
        .order("created_at", { ascending: false })
        .limit(100),
      supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "member"),
      supabase.from("reports").select("id, target_type, reason, details, created_at").eq("status", "open").order("created_at"),
      supabase
        .from("audit_log")
        .select("id, action, target_type, details, created_at, profiles(display_name)")
        .order("created_at", { ascending: false })
        .limit(15),
    ]);

  if (questions.error) fail("questions", questions.error);
  if (feed.error) fail("questions", feed.error);
  if (assignments.error) fail("assignments", assignments.error);
  if (videos.error) fail("videos", videos.error);
  if (mentors.error) fail("mentors", mentors.error);
  if (applications.error) fail("mentor applications", applications.error);
  if (members.error) fail("members", members.error);
  if (memberCount.error) fail("members", memberCount.error);
  if (reports.error) fail("reports", reports.error);
  if (audit.error) fail("the audit log", audit.error);

  const feedById = new Map(feed.data.map((f) => [f.id, f]));
  const mentorName = new Map(mentors.data.map((m) => [m.profile_id, m.profiles?.display_name ?? "Mentor"]));
  const categories = await supabase.from("categories").select("id, slug");
  if (categories.error) fail("topics", categories.error);
  const categorySlug = new Map(categories.data.map((c) => [c.id, c.slug]));

  // Status and topic breakdowns
  const statusCounts = new Map<QuestionStatus, number>();
  const topicCounts = new Map<string, number>();
  for (const q of questions.data) {
    statusCounts.set(q.status, (statusCounts.get(q.status) ?? 0) + 1);
    const slug = q.categories?.slug;
    if (slug) topicCounts.set(slug, (topicCounts.get(slug) ?? 0) + 1);
  }

  const reviewQueue = questions.data
    .filter((q) => q.status === "submitted" || q.status === "under_review")
    .map((q) => ({
      id: q.id,
      code: q.code,
      title: q.title,
      excerpt: q.body.slice(0, 220),
      isPublic: q.is_public,
      categorySlug: q.categories?.slug ?? "",
      subtopic: feedById.get(q.id)?.subtopic ?? "",
      askedBy: feedById.get(q.id)?.asked_by ?? null,
      preferredMentor: q.preferred_mentor_id ? (mentorName.get(q.preferred_mentor_id) ?? null) : null,
      status: q.status,
      priority: q.priority,
      askedAt: q.created_at,
    }));

  // Assignments grouped by question
  type AssignmentRow = (typeof assignments.data)[number];
  const byQuestion = new Map<string, AssignmentRow[]>();
  for (const a of assignments.data) byQuestion.set(a.question_id, [...(byQuestion.get(a.question_id) ?? []), a]);
  const tracks: AssignmentTrack[] = questions.data
    .filter((q) => byQuestion.has(q.id) && OPEN.includes(q.status))
    .map((q) => {
      const rows = byQuestion.get(q.id)!;
      const due = rows.map((r) => r.due_at).filter(Boolean).sort()[0] ?? q.due_at;
      return {
        id: q.id,
        code: q.code,
        title: q.title,
        dueAt: due,
        priority: q.priority,
        status: q.status,
        mentors: rows.map((r) => ({
          assignmentId: r.id,
          mentorId: r.mentor_id,
          name: r.mentor_profiles?.profiles?.display_name ?? "Mentor",
          status: r.status,
          declineReason: r.decline_reason,
        })),
      };
    });

  const videoQueue = videos.data
    .filter((v) => v.status === "submitted" || v.status === "under_review" || v.status === "approved")
    .map((v) => ({
      id: v.id,
      code: v.questions?.code ?? "",
      title: v.title,
      mentorName: v.mentor_profiles?.profiles?.display_name ?? "Mentor",
      status: v.status,
      durationSeconds: v.duration_seconds,
      submittedAt: v.submitted_at ?? v.updated_at,
      description: v.description,
      youtubeId: youtubeId(v.video_url),
      videoUrl: v.video_url,
      questionTitle: v.questions?.title ?? "",
    }));

  const mentorRows = mentors.data.map((m) => {
    const own = assignments.data.filter((a) => a.mentor_id === m.profile_id);
    const replies = own.filter((a) => a.responded_at).map((a) => hoursBetween(a.created_at, a.responded_at!));
    return {
      id: m.profile_id,
      slug: m.slug,
      name: m.profiles?.display_name ?? "Mentor",
      title: m.title,
      tone: (m.profiles?.tone ?? "violet") as Tone,
      verified: m.verified,
      listed: m.is_listed && m.profiles?.role === "mentor",
      isActive: m.profiles?.role === "mentor",
      active: own.filter((a) => a.status === "pending" || a.status === "accepted").length,
      published: videos.data.filter((v) => v.mentor_id === m.profile_id && v.status === "published").length,
      avgResponseHours: replies.length ? Math.round(replies.reduce((a, b) => a + b, 0) / replies.length) : null,
    };
  });

  const open = questions.data.filter((q) => OPEN.includes(q.status)).length;
  const waiting = reviewQueue.length;
  const published = videos.data.filter((v) => v.status === "published").length;

  return {
    user,
    stats: [
      { label: "Members", value: String(memberCount.count ?? 0), tone: "violet" },
      { label: "Mentors", value: String(mentorRows.filter((m) => m.listed).length), tone: "cyan" },
      { label: "Open questions", value: String(open), tone: "amber" },
      { label: "Waiting for review", value: String(waiting), hint: "New questions", tone: "bubblegum" },
      { label: "Videos to review", value: String(videoQueue.length), tone: "violet" },
      { label: "Published answers", value: String(published), tone: "cyan" },
    ],
    reviewQueue: reviewQueue.sort(
      (a, b) => Number(b.priority === "urgent") - Number(a.priority === "urgent") || a.askedAt.localeCompare(b.askedAt),
    ),
    assignments: tracks,
    videoQueue,
    mentors: mentorRows,
    reports: reports.data.map((r) => ({
      id: r.id,
      targetType: r.target_type,
      target: r.details ?? `A reported ${r.target_type}`,
      reason: r.reason.replace(/_/g, " "),
      reportedAt: r.created_at,
    })),
    audit: audit.data.map((a) => ({
      id: String(a.id),
      actor: a.profiles?.display_name ?? "System",
      action: describeAudit(a.action, a.details),
      at: a.created_at,
    })),
    byStatus: OPEN.map((status) => ({ status, count: statusCounts.get(status) ?? 0 })).filter((r) => r.count > 0),
    byCategory: [...topicCounts.entries()].map(([slug, count]) => ({ categorySlug: slug, count })).sort((a, b) => b.count - a.count),
    // RLS returns rows only to super admins (and applicants their own), so a normal admin gets [].
    canReviewApplications: viewer.role === "super_admin",
    applications: applications.data.map((a) => ({
      id: a.id,
      applicantName: a.applicant?.display_name || "Applicant",
      applicantHandle: a.applicant?.handle ?? null,
      applicantTone: (a.applicant?.tone ?? "violet") as Tone,
      applicantRole: (a.applicant?.role ?? "member") as UserRole,
      email: a.email,
      title: a.title,
      qualifications: a.qualifications,
      statement: a.statement,
      socials: [
        { label: "YouTube", url: a.youtube_url },
        { label: "Instagram", url: a.instagram_url },
        { label: "Facebook", url: a.facebook_url },
        { label: "TikTok", url: a.tiktok_url },
        { label: "Website", url: a.other_url },
        ...a.links.map((url) => ({ label: "Link", url })),
      ].filter((l): l is { label: string; url: string } => Boolean(l.url)),
      categorySlugs: a.category_ids.map((id) => categorySlug.get(id) ?? "").filter(Boolean),
      submittedAt: a.created_at,
      status: a.status,
      reviewNote: a.review_note,
      reviewedAt: a.reviewed_at,
      reviewerName: a.reviewer?.display_name ?? null,
    })),
    members: members.data.map((m) => ({
      id: m.id,
      name: m.display_name,
      handle: m.handle,
      role: m.role as UserRole,
      tone: m.tone as Tone,
      joinedAt: m.created_at,
      onboarded: m.onboarded_at !== null,
    })),
    mentorOptions: mentors.data
      .filter((m) => m.profiles?.role === "mentor")
      .map((m) => ({
        id: m.profile_id,
        name: m.profiles?.display_name ?? "Mentor",
        categorySlugs: m.mentor_categories.map((c) => c.categories?.slug ?? "").filter(Boolean),
        listed: m.is_listed,
      })),
  };
}

function describeAudit(action: string, details: unknown): string {
  const d = (details ?? {}) as Record<string, unknown>;
  const code = typeof d.question === "string" ? ` ${d.question}` : "";
  const labels: Record<string, string> = {
    "assignment.created": `assigned a mentor to${code}`,
    "video.under_review": `started reviewing the video for${code}`,
    "video.approved": `approved the video for${code}`,
    "video.rejected": `asked for changes to the video for${code}`,
    "video.published": `published the answer to${code}`,
    "role.changed": `changed a role${typeof d.to === "string" ? ` to ${d.to}` : ""}`,
  };
  return labels[action] ?? action.replace(/[._]/g, " ");
}

export async function getMentorDashboard(viewer: Viewer): Promise<MentorDashboard> {
  const supabase = await createClient();

  const [user, profile, assignments, videos, notifications] = await Promise.all([
    getDashboardUser(viewer),
    supabase
      .from("mentor_profiles")
      .select("profile_id, slug, title, intro, qualifications, expertise, verified, is_listed, profiles!mentor_profiles_profile_id_fkey(display_name, tone, avatar_url, bio), mentor_categories(categories(slug))")
      .eq("profile_id", viewer.id)
      .maybeSingle(),
    supabase
      .from("question_assignments")
      .select("id, question_id, status, due_at, admin_note, created_at, responded_at, questions(code, title, body, priority, categories(slug), subcategories(name))")
      .eq("mentor_id", viewer.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("video_answers")
      .select("id, question_id, title, description, video_url, status, review_note, updated_at, duration_seconds, view_count, questions(code, slug)")
      .eq("mentor_id", viewer.id)
      .order("updated_at", { ascending: false }),
    getNotifications(viewer.id),
  ]);
  if (profile.error) fail("your mentor profile", profile.error);
  if (assignments.error) fail("your assignments", assignments.error);
  if (videos.error) fail("your videos", videos.error);

  const videoByQuestion = new Map(videos.data.map((v) => [v.question_id, v.id]));
  const list: MentorAssignment[] = assignments.data.map((a) => ({
    id: a.id,
    questionId: a.question_id,
    code: a.questions?.code ?? "",
    title: a.questions?.title ?? "",
    excerpt: (a.questions?.body ?? "").slice(0, 400),
    categorySlug: a.questions?.categories?.slug ?? "",
    subtopic: a.questions?.subcategories?.name ?? "",
    status: a.status as AssignmentStatus,
    priority: (a.questions?.priority ?? "normal") as Priority,
    dueAt: a.due_at,
    assignedAt: a.created_at,
    adminNote: a.admin_note,
    videoId: videoByQuestion.get(a.question_id) ?? null,
  }));

  const mine: MentorVideo[] = videos.data.map((v) => ({
    id: v.id,
    questionId: v.question_id,
    questionSlug: v.questions?.slug ?? "",
    code: v.questions?.code ?? "",
    title: v.title,
    description: v.description,
    videoUrl: v.video_url,
    status: v.status as VideoStatus,
    reviewNote: v.review_note,
    updatedAt: v.updated_at,
    durationSeconds: v.duration_seconds,
    views: v.view_count,
  }));

  const published = mine.filter((v) => v.status === "published");
  const replies = assignments.data.filter((a) => a.responded_at).map((a) => hoursBetween(a.created_at, a.responded_at!));
  const p = profile.data;

  return {
    user,
    mentor: p
      ? {
          id: p.profile_id,
          slug: p.slug,
          name: p.profiles?.display_name ?? viewer.displayName,
          title: p.title,
          intro: p.intro,
          qualifications: p.qualifications,
          categorySlugs: p.mentor_categories.map((c) => c.categories?.slug ?? "").filter(Boolean),
          expertise: p.expertise,
          publishedVideos: published.length,
          verified: p.verified,
          tone: (p.profiles?.tone ?? "violet") as Tone,
          avatarUrl: p.profiles?.avatar_url ?? null,
        }
      : null,
    bio: p?.profiles?.bio ?? "",
    stats: [
      { label: "New for you", value: String(list.filter((a) => a.status === "pending").length), tone: "amber" },
      { label: "In progress", value: String(list.filter((a) => a.status === "accepted").length), tone: "violet" },
      {
        label: "With the review team",
        value: String(mine.filter((v) => ["submitted", "under_review", "approved"].includes(v.status)).length),
        tone: "bubblegum",
      },
      { label: "Published", value: String(published.length), tone: "cyan" },
    ],
    performance: [
      { label: "Total views", value: String(published.reduce((sum, v) => sum + v.views, 0)), tone: "violet" },
      { label: "Completed", value: String(list.filter((a) => a.status === "completed").length), hint: "Assignments", tone: "cyan" },
      { label: "Declined", value: String(list.filter((a) => a.status === "declined").length), tone: "paper" },
      {
        label: "Avg. reply time",
        value: replies.length ? `${Math.round(replies.reduce((a, b) => a + b, 0) / replies.length)}h` : "—",
        hint: "From assignment to accept or decline",
        tone: "amber",
      },
    ],
    assignments: list,
    videos: mine,
    notifications: notifications.items,
  };
}

/** Everything editable on the content page, drafts included (admins only, by RLS). */
export async function getAdminContent() {
  const supabase = await createClient();
  const [blocks, sessions, discussions, testimonials] = await Promise.all([
    supabase
      .from("site_blocks")
      .select("id, key, label, title, body, cta_label, cta_href, is_published, updated_at, profiles(display_name)")
      .order("key"),
    supabase
      .from("live_sessions")
      .select("id, title, starts_at, duration_minutes, tone, is_published, mentor_profiles(profiles!mentor_profiles_profile_id_fkey(display_name))")
      .order("starts_at", { ascending: false }),
    supabase
      .from("discussions")
      .select("id, title, reply_count, last_activity_at, is_published, categories(slug)")
      .order("last_activity_at", { ascending: false }),
    supabase.from("testimonials").select("id, quote, name, detail, is_published").order("sort_order"),
  ]);
  if (blocks.error) fail("site text", blocks.error);
  if (sessions.error) fail("live sessions", sessions.error);
  if (discussions.error) fail("discussions", discussions.error);
  if (testimonials.error) fail("testimonials", testimonials.error);

  return {
    blocks: blocks.data.map((b) => ({
      id: b.id,
      key: b.key,
      label: b.label,
      title: b.title,
      body: b.body,
      ctaLabel: b.cta_label,
      ctaHref: b.cta_href,
      isPublished: b.is_published,
      updatedBy: b.profiles?.display_name ?? "",
      updatedAt: b.updated_at,
    })),
    sessions: sessions.data.map((s) => ({
      id: s.id,
      title: s.title,
      startsAt: s.starts_at,
      durationMinutes: s.duration_minutes,
      tone: s.tone as Tone,
      hostName: s.mentor_profiles?.profiles?.display_name ?? "",
      published: s.is_published,
    })),
    discussions: discussions.data.map((d) => ({
      id: d.id,
      title: d.title,
      replies: d.reply_count,
      lastActivityAt: d.last_activity_at,
      categorySlug: d.categories?.slug ?? "",
      published: d.is_published,
    })),
    testimonials: testimonials.data.map((t) => ({ id: t.id, quote: t.quote, name: t.name, detail: t.detail, published: t.is_published })),
  };
}
