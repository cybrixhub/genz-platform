/**
 * Data access layer. Pages and components read data only through these
 * functions. Today they return MOCK DATA; in the database phase each body
 * becomes a Supabase query and the signatures stay the same.
 */
import { categories } from "@/data/categories";
import { mockMentors } from "@/data/mock/mentors";
import { mockQuestions, MOCK_NOW } from "@/data/mock/questions";
import { mockDiscussions, mockLiveSessions, mockTestimonials, mockVideoAnswers } from "@/data/mock/content";
import { mockAdminDashboard, mockMemberDashboard, mockMentorDashboard } from "@/data/mock/dashboard";
import { MOCK_ASKER_THREADS, MOCK_MENTOR_NAME, mockConversations, mockSiteBlocks } from "@/data/mock/conversations";
import type {
  AdminDashboard,
  Category,
  ConversationThread,
  ConversationViewer,
  Discussion,
  LiveSession,
  MemberDashboard,
  Mentor,
  MentorDashboard,
  Question,
  SiteBlock,
  Testimonial,
  VideoAnswer,
} from "@/types";

/** Reference "now" for relative timestamps while data is static. */
export const referenceNow = MOCK_NOW;

const take = <T,>(items: T[], limit?: number) => (limit ? items.slice(0, limit) : items);

export async function getCategories(): Promise<Category[]> {
  return categories;
}

/** Lookup map for rendering category names, tones and links from a slug. */
export async function getCategoryMap(): Promise<Record<string, Category>> {
  return Object.fromEntries(categories.map((category) => [category.slug, category]));
}

export async function getMentors(limit?: number): Promise<Mentor[]> {
  return take(mockMentors, limit);
}

/** Most discussed first. */
export async function getTrendingQuestions(limit?: number): Promise<Question[]> {
  return take([...mockQuestions].sort((a, b) => b.discussionCount - a.discussionCount), limit);
}

/** Published answers, newest first. */
export async function getRecentlyAnswered(limit?: number): Promise<Question[]> {
  return take(
    mockQuestions.filter((q) => q.status === "published").sort((a, b) => b.askedAt.localeCompare(a.askedAt)),
    limit,
  );
}

export async function getLatestVideoAnswers(limit?: number): Promise<VideoAnswer[]> {
  return take([...mockVideoAnswers].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)), limit);
}

export async function getDiscussions(limit?: number): Promise<Discussion[]> {
  return take(mockDiscussions, limit);
}

export async function getUpcomingSessions(limit?: number): Promise<LiveSession[]> {
  return take([...mockLiveSessions].sort((a, b) => a.startsAt.localeCompare(b.startsAt)), limit);
}

export async function getTestimonials(): Promise<Testimonial[]> {
  return mockTestimonials;
}

/* Dashboards. Today: MOCK DATA. With accounts, each reads the signed-in
   user's rows through RLS (mentors only ever get their own). */

export async function getMemberDashboard(): Promise<MemberDashboard> {
  return mockMemberDashboard;
}

export async function getMentorDashboard(): Promise<MentorDashboard> {
  return mockMentorDashboard;
}

export async function getAdminDashboard(): Promise<AdminDashboard> {
  return mockAdminDashboard;
}

/**
 * Conversations a viewer can open. Mirrors the database rules: admins see
 * every thread, mentors only threads they are assigned to (not declined), and
 * askers only their own, without staff-only notes.
 */
export async function getConversations(viewer: ConversationViewer): Promise<ConversationThread[]> {
  if (viewer === "admin") return mockConversations;
  if (viewer === "mentor") {
    return mockConversations.filter((t) =>
      t.mentors.some((m) => m.name === MOCK_MENTOR_NAME && m.status !== "declined" && m.status !== "cancelled"),
    );
  }
  return mockConversations
    .filter((t) => MOCK_ASKER_THREADS.includes(t.code))
    .map((t) => ({ ...t, messages: t.messages.filter((m) => m.audience === "everyone") }));
}

export async function getSiteBlocks(): Promise<SiteBlock[]> {
  return mockSiteBlocks;
}
