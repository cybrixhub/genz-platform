/**
 * The signed-in member's own data. Every query runs as that user, so Row Level Security
 * returns only their questions, notifications, saved videos and follows.
 */
import "server-only";
import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Viewer } from "@/lib/auth";
import { youtubeId } from "@/lib/youtube";
import type {
  AppNotification,
  DashboardUser,
  MemberDashboard,
  MemberQuestion,
  Mentor,
  QuestionStatus,
  StatusEvent,
  Tone,
  VideoAnswer,
} from "@/types";

function fail(what: string, error: { message: string }): never {
  throw new Error(`Couldn't load ${what}: ${error.message}`);
}

/** The current time for a request-time render (never during prerendering). */
export async function requestNow(): Promise<Date> {
  await io();
  return new Date();
}

export async function getDashboardUser(viewer: Viewer): Promise<DashboardUser> {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("tone").eq("id", viewer.id).maybeSingle();
  return {
    name: viewer.displayName,
    handle: viewer.handle ?? "",
    role: viewer.role,
    tone: (data?.tone ?? "violet") as Tone,
  };
}

export async function getNotifications(userId: string, limit = 20): Promise<{ items: AppNotification[]; unread: number }> {
  const supabase = await createClient();
  const [list, unread] = await Promise.all([
    supabase
      .from("notifications")
      .select("id, kind, title, body, created_at, read_at, question_id")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit),
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", userId).is("read_at", null),
  ]);
  if (list.error) fail("notifications", list.error);
  if (unread.error) fail("notifications", unread.error);
  return {
    items: list.data.map((n) => ({
      id: n.id,
      kind: n.kind,
      title: n.title,
      body: n.body,
      at: n.created_at,
      read: n.read_at !== null,
      questionId: n.question_id,
    })),
    unread: unread.count ?? 0,
  };
}

const ANSWERED: QuestionStatus[] = ["published"];
const WITH_MENTORS: QuestionStatus[] = ["assigned", "accepted", "in_progress", "answer_submitted", "admin_review"];

export async function getMemberDashboard(viewer: Viewer): Promise<MemberDashboard> {
  const supabase = await createClient();

  const mine = await supabase
    .from("my_questions")
    .select("id, code, slug, title, status, is_anonymous, created_at")
    .order("created_at", { ascending: false });
  if (mine.error) fail("your questions", mine.error);
  const ids = mine.data.map((q) => q.id!).filter(Boolean);

  const [feed, history, notifications, interests, user, saved, following, application] = await Promise.all([
    ids.length
      ? supabase.from("question_feed").select("id, category_slug, subtopic, mentor_name").in("id", ids)
      : Promise.resolve({ data: [], error: null }),
    ids.length
      ? supabase
          .from("question_status_history")
          .select("question_id, to_status, created_at")
          .in("question_id", ids)
          .order("created_at")
      : Promise.resolve({ data: [], error: null }),
    getNotifications(viewer.id),
    supabase.from("user_interests").select("categories(slug)").eq("user_id", viewer.id),
    getDashboardUser(viewer),
    getSavedVideos(viewer.id),
    getFollowedMentors(viewer.id),
    // RLS: an applicant reads only their own applications.
    supabase
      .from("mentor_applications")
      .select("status, title, created_at, reviewed_at, review_note")
      .eq("applicant_id", viewer.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  if (feed.error) fail("your questions", feed.error);
  if (history.error) fail("status history", history.error);
  if (interests.error) fail("your interests", interests.error);

  const details = new Map(feed.data.map((f) => [f.id, f]));
  const events = new Map<string, StatusEvent[]>();
  for (const h of history.data) {
    const list = events.get(h.question_id) ?? [];
    list.push({ status: h.to_status, at: h.created_at });
    events.set(h.question_id, list);
  }

  const questions: MemberQuestion[] = mine.data.map((q) => {
    const d = details.get(q.id);
    return {
      id: q.id!,
      slug: q.slug ?? "",
      code: q.code ?? "",
      title: q.title ?? "",
      categorySlug: d?.category_slug ?? "",
      subtopic: d?.subtopic ?? "",
      anonymous: Boolean(q.is_anonymous),
      status: q.status ?? "submitted",
      mentorName: d?.mentor_name ?? null,
      history: events.get(q.id!) ?? [{ status: q.status ?? "submitted", at: q.created_at ?? "" }],
    };
  });

  const count = (statuses: QuestionStatus[]) => questions.filter((q) => statuses.includes(q.status)).length;

  return {
    user,
    stats: [
      { label: "Questions asked", value: String(questions.length), tone: "violet" },
      { label: "Answered", value: String(count(ANSWERED)), hint: "Video published", tone: "cyan" },
      { label: "In progress", value: String(count(WITH_MENTORS)), hint: "With mentors", tone: "amber" },
      { label: "Unread alerts", value: String(notifications.unread), tone: "bubblegum" },
    ],
    questions,
    notifications: notifications.items,
    savedVideos: saved.videos,
    followedMentors: following.mentors,
    interests: interests.data.map((i) => i.categories?.slug).filter((slug): slug is string => Boolean(slug)),
    mentorApplication: application.data
      ? {
          status: application.data.status,
          title: application.data.title,
          submittedAt: application.data.created_at,
          reviewedAt: application.data.reviewed_at,
          reviewNote: application.data.review_note,
        }
      : null,
    sectionErrors: {
      ...(saved.error ? { saved: saved.error } : {}),
      ...(following.error ? { following: following.error } : {}),
      ...(application.error ? { application: `Your mentor application couldn't load (${application.error.message}).` } : {}),
    },
  };
}

async function getSavedVideos(userId: string): Promise<{ videos: VideoAnswer[]; error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("video_bookmarks")
    .select(
      "created_at, video_answers(id, title, description, duration_seconds, view_count, published_at, video_url, " +
        "questions(code, slug, title, categories(slug)), mentor_profiles(slug, profiles!mentor_profiles_profile_id_fkey(display_name, tone)))",
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) return { videos: [], error: `Saved videos aren't available yet (${error.message}).` };

  type Row = {
    video_answers: {
      id: string;
      title: string;
      description: string;
      duration_seconds: number | null;
      view_count: number;
      published_at: string | null;
      video_url: string | null;
      questions: { code: string; slug: string; title: string; categories: { slug: string } | null } | null;
      mentor_profiles: { slug: string; profiles: { display_name: string; tone: string } | null } | null;
    } | null;
  };
  const videos = (data as unknown as Row[])
    .map((row) => row.video_answers)
    .filter((v): v is NonNullable<Row["video_answers"]> => Boolean(v))
    .map((v) => ({
      id: v.id,
      slug: v.questions?.slug ?? "",
      title: v.title,
      description: v.description,
      mentorName: v.mentor_profiles?.profiles?.display_name ?? "Mentor",
      mentorSlug: v.mentor_profiles?.slug ?? null,
      categorySlug: v.questions?.categories?.slug ?? "",
      durationSeconds: v.duration_seconds,
      views: v.view_count,
      tone: (v.mentor_profiles?.profiles?.tone ?? "violet") as Tone,
      publishedAt: v.published_at ?? "",
      youtubeId: youtubeId(v.video_url),
      questionCode: v.questions?.code ?? "",
      questionTitle: v.questions?.title ?? "",
    }));
  return { videos };
}

async function getFollowedMentors(userId: string): Promise<{ mentors: Mentor[]; error?: string }> {
  const supabase = await createClient();
  const follows = await supabase.from("mentor_follows").select("mentor_id").eq("user_id", userId);
  if (follows.error) return { mentors: [], error: `Following isn't available yet (${follows.error.message}).` };
  const ids = follows.data.map((f) => f.mentor_id);
  if (!ids.length) return { mentors: [] };

  const { data, error } = await supabase
    .from("mentor_directory")
    .select("id, slug, name, title, intro, qualifications, category_slugs, expertise, published_videos, verified, tone, avatar_url")
    .in("id", ids);
  if (error) return { mentors: [], error: error.message };
  return {
    mentors: data.map((m) => ({
      id: m.id ?? "",
      slug: m.slug ?? "",
      name: m.name ?? "",
      title: m.title ?? "",
      intro: m.intro ?? "",
      qualifications: m.qualifications ?? "",
      categorySlugs: m.category_slugs ?? [],
      expertise: m.expertise ?? [],
      publishedVideos: m.published_videos ?? 0,
      verified: Boolean(m.verified),
      tone: (m.tone ?? "violet") as Tone,
      avatarUrl: m.avatar_url,
    })),
  };
}

/** Whether the signed-in member saved this video / follows this mentor (false when signed out). */
export async function getMemberRelations(
  userId: string,
): Promise<{ savedVideoIds: Set<string>; followedMentorIds: Set<string> }> {
  const supabase = await createClient();
  const [saved, follows] = await Promise.all([
    supabase.from("video_bookmarks").select("video_id").eq("user_id", userId),
    supabase.from("mentor_follows").select("mentor_id").eq("user_id", userId),
  ]);
  return {
    savedVideoIds: new Set((saved.data ?? []).map((s) => s.video_id)),
    followedMentorIds: new Set((follows.data ?? []).map((f) => f.mentor_id)),
  };
}
