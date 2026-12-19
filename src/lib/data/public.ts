/**
 * Public reads: everything a signed-out visitor may see. Each runs with the anon role,
 * so Row Level Security returns only published content, and each is cached with a tag
 * that the admin and mentor actions refresh with updateTag().
 */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { youtubeId } from "@/lib/youtube";
import type {
  Category,
  CategoryIcon,
  Discussion,
  LiveSession,
  Mentor,
  Question,
  QuestionDetail,
  SiteBlock,
  Testimonial,
  Tone,
  VideoAnswer,
} from "@/types";

export const TAGS = {
  categories: "categories",
  mentors: "mentors",
  questions: "questions",
  videos: "videos",
  content: "content",
} as const;

/** Throws a readable error instead of silently showing nothing (or sample data). */
function check<T>(result: { data: T | null; error: { message: string } | null }, what: string): T {
  if (result.error) throw new Error(`Couldn't load ${what}: ${result.error.message}`);
  return result.data as T;
}

/** "Now" for relative times on cached pages, refreshed every few minutes. */
export async function getNow(): Promise<Date> {
  "use cache";
  cacheLife("minutes");
  return new Date();
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.categories);
  const rows = check(
    await createPublicClient()
      .from("categories")
      .select("id, slug, letter, name, short_name, description, icon, tone, sort_order, subcategories(name, sort_order)")
      .order("sort_order"),
    "topics",
  );
  return rows.map((c) => ({
    id: c.id,
    slug: c.slug,
    letter: c.letter,
    name: c.name,
    shortName: c.short_name,
    description: c.description,
    icon: c.icon as CategoryIcon,
    tone: c.tone as Tone,
    subtopics: [...c.subcategories].sort((a, b) => a.sort_order - b.sort_order).map((s) => s.name),
  }));
}

/** Lookup map for rendering category names, tones and links from a slug. */
export async function getCategoryMap(): Promise<Record<string, Category>> {
  const categories = await getCategories();
  return Object.fromEntries(categories.map((category) => [category.slug, category]));
}

type MentorRow = {
  id: string | null;
  slug: string | null;
  name: string | null;
  title: string | null;
  intro: string | null;
  qualifications: string | null;
  category_slugs: string[] | null;
  expertise: string[] | null;
  published_videos: number | null;
  verified: boolean | null;
  tone: string | null;
  avatar_url: string | null;
};

const mentorColumns =
  "id, slug, name, title, intro, qualifications, category_slugs, expertise, published_videos, verified, tone, avatar_url";

function toMentor(m: MentorRow): Mentor {
  return {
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
  };
}

/** Approved, listed mentors. Verified first, then by published answers. */
export async function getMentors(limit?: number): Promise<Mentor[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.mentors);
  let query = createPublicClient()
    .from("mentor_directory")
    .select(mentorColumns)
    .order("verified", { ascending: false })
    .order("published_videos", { ascending: false })
    .order("name");
  if (limit) query = query.limit(limit);
  return check(await query, "mentors").map(toMentor);
}

export async function getMentorBySlug(slug: string): Promise<Mentor | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.mentors, `mentor:${slug}`);
  const row = check(
    await createPublicClient().from("mentor_directory").select(mentorColumns).eq("slug", slug).maybeSingle(),
    "this mentor",
  );
  return row ? toMentor(row) : null;
}

type FeedRow = {
  id: string | null;
  code: string | null;
  slug: string | null;
  title: string | null;
  excerpt: string | null;
  category_slug: string | null;
  subtopic: string | null;
  asked_by: string | null;
  mentor_name: string | null;
  status: Question["status"] | null;
  view_count: number | null;
  asked_at: string | null;
};

const feedColumns = "id, code, slug, title, excerpt, category_slug, subtopic, asked_by, mentor_name, status, view_count, asked_at";

function toQuestion(q: FeedRow): Question {
  return {
    id: q.id ?? "",
    code: q.code ?? "",
    slug: q.slug ?? "",
    title: q.title ?? "",
    excerpt: q.excerpt ?? "",
    categorySlug: q.category_slug ?? "",
    subtopic: q.subtopic ?? "",
    askedBy: q.asked_by,
    mentorName: q.mentor_name,
    status: q.status ?? "submitted",
    discussionCount: 0,
    views: q.view_count ?? 0,
    askedAt: q.asked_at ?? "",
  };
}

/**
 * Public questions (approved by an admin), newest activity first.
 * Optional filters: topic slug and a full-text search.
 */
export async function getPublicQuestions(
  options: { limit?: number; category?: string; search?: string; answered?: boolean } = {},
): Promise<Question[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.questions);
  let query = createPublicClient().from("question_feed").select(feedColumns).order("status_changed_at", { ascending: false });
  if (options.category) query = query.eq("category_slug", options.category);
  if (options.answered === true) query = query.eq("status", "published");
  if (options.answered === false) query = query.neq("status", "published");
  if (options.search?.trim()) query = query.textSearch("search", options.search.trim(), { type: "websearch", config: "english" });
  if (options.limit) query = query.limit(options.limit);
  return check(await query, "questions").map(toQuestion);
}

/** Open public questions, most viewed first. */
export async function getTrendingQuestions(limit?: number): Promise<Question[]> {
  const open = await getPublicQuestions({ answered: false });
  return [...open].sort((a, b) => b.views - a.views).slice(0, limit ?? open.length);
}

export async function getRecentlyAnswered(limit?: number): Promise<Question[]> {
  return getPublicQuestions({ answered: true, limit });
}

const videoColumns =
  "id, title, description, duration_seconds, view_count, published_at, video_url, " +
  "questions(code, slug, title, categories(slug)), mentor_profiles(slug, profiles!mentor_profiles_profile_id_fkey(display_name, tone))";

type VideoRow = {
  id: string;
  title: string;
  description: string;
  duration_seconds: number | null;
  view_count: number;
  published_at: string | null;
  video_url: string | null;
  questions: { code: string; slug: string; title: string; categories: { slug: string } | null } | null;
  mentor_profiles: { slug: string; profiles: { display_name: string; tone: string } | null } | null;
};

function toVideo(v: VideoRow): VideoAnswer {
  return {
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
  };
}

/** Published answers only (RLS hides the rest), newest first. */
export async function getLatestVideoAnswers(limit?: number): Promise<VideoAnswer[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.videos);
  let query = createPublicClient()
    .from("video_answers")
    .select(videoColumns)
    .eq("status", "published")
    .order("published_at", { ascending: false });
  if (limit) query = query.limit(limit);
  return (check(await query, "video answers") as unknown as VideoRow[]).map(toVideo);
}

export async function getMentorVideos(mentorId: string): Promise<VideoAnswer[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.videos);
  const rows = check(
    await createPublicClient()
      .from("video_answers")
      .select(videoColumns)
      .eq("status", "published")
      .eq("mentor_id", mentorId)
      .order("published_at", { ascending: false }),
    "this mentor's answers",
  );
  return (rows as unknown as VideoRow[]).map(toVideo);
}

/** A public question with its published answers, or null if it isn't public. */
export async function getQuestionBySlug(slug: string): Promise<QuestionDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.questions, TAGS.videos);
  const supabase = createPublicClient();
  const found = await supabase.from("question_feed").select(feedColumns).eq("slug", slug).maybeSingle();
  if (found.error) throw new Error(`Couldn't load this question: ${found.error.message}`);
  const feed = found.data as FeedRow | null;
  if (!feed?.id) return null;

  const [body, videos] = await Promise.all([
    supabase.from("questions").select("body").eq("id", feed.id).maybeSingle(),
    supabase
      .from("video_answers")
      .select(videoColumns)
      .eq("status", "published")
      .eq("question_id", feed.id)
      .order("published_at"),
  ]);
  return {
    ...toQuestion(feed),
    body: check(body, "this question")?.body ?? "",
    answers: (check(videos, "the answers") as unknown as VideoRow[]).map(toVideo),
  };
}

export async function getDiscussions(limit?: number): Promise<Discussion[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.content);
  let query = createPublicClient()
    .from("discussions")
    .select("id, slug, title, reply_count, mentor_joined, participants, last_activity_at, categories(slug)")
    .eq("is_published", true)
    .order("last_activity_at", { ascending: false });
  if (limit) query = query.limit(limit);
  return check(await query, "discussions").map((d) => ({
    id: d.id,
    slug: d.slug,
    title: d.title,
    categorySlug: d.categories?.slug ?? "",
    replies: d.reply_count,
    participants: Array.isArray(d.participants) ? (d.participants as Discussion["participants"]) : [],
    mentorJoined: d.mentor_joined,
    lastActivityAt: d.last_activity_at,
  }));
}

/** Published sessions that haven't started yet. */
export async function getUpcomingSessions(limit?: number): Promise<LiveSession[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.content);
  const now = new Date().toISOString();
  let query = createPublicClient()
    .from("live_sessions")
    .select("id, slug, title, starts_at, duration_minutes, tone, categories(slug), mentor_profiles(title, profiles!mentor_profiles_profile_id_fkey(display_name))")
    .eq("is_published", true)
    .gte("starts_at", now)
    .order("starts_at");
  if (limit) query = query.limit(limit);
  return check(await query, "live sessions").map((s) => ({
    id: s.id,
    slug: s.slug,
    title: s.title,
    hostName: s.mentor_profiles?.profiles?.display_name ?? "",
    hostTitle: s.mentor_profiles?.title ?? "",
    categorySlug: s.categories?.slug ?? "",
    startsAt: s.starts_at,
    durationMinutes: s.duration_minutes,
    tone: s.tone as Tone,
  }));
}

export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.content);
  const rows = check(
    await createPublicClient()
      .from("testimonials")
      .select("id, quote, name, detail, tone")
      .eq("is_published", true)
      .order("sort_order"),
    "testimonials",
  );
  return rows.map((t) => ({ id: t.id, quote: t.quote, name: t.name, detail: t.detail, tone: t.tone as Tone }));
}

export async function getSiteBlocks(): Promise<SiteBlock[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.content);
  const rows = check(
    await createPublicClient()
      .from("site_blocks")
      .select("id, key, label, title, body, cta_label, cta_href, is_published, updated_at")
      .eq("is_published", true)
      .order("key"),
    "site text",
  );
  return rows.map((b) => ({
    id: b.id,
    key: b.key,
    label: b.label,
    title: b.title,
    body: b.body,
    ctaLabel: b.cta_label,
    ctaHref: b.cta_href,
    isPublished: b.is_published,
    updatedBy: "",
    updatedAt: b.updated_at,
  }));
}
