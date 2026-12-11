/**
 * Data access layer.
 *
 * Every page and component reads data through these async functions.
 * Today they return MOCK DATA from src/data/mock. In Phase 2 each body
 * is replaced with a Supabase query (RLS-scoped). Signatures stay the same,
 * so no UI code needs to change.
 */
import { mockMentors } from "@/data/mock/mentors";
import { mockQuestions, MOCK_NOW } from "@/data/mock/questions";
import { mockTopics } from "@/data/mock/topics";
import { mockVideoAnswers } from "@/data/mock/videos";
import { mockDiscussions, mockLiveSessions } from "@/data/mock/community";
import type { Discussion, LiveSession, Mentor, Question, Topic, VideoAnswer } from "@/types";

/** Reference "now" for relative timestamps while data is static. */
export const referenceNow = MOCK_NOW;

export async function getMentors(limit?: number): Promise<Mentor[]> {
  return limit ? mockMentors.slice(0, limit) : mockMentors;
}

export async function getTrendingQuestions(limit?: number): Promise<Question[]> {
  const sorted = [...mockQuestions].sort((a, b) => b.upvotes - a.upvotes);
  return limit ? sorted.slice(0, limit) : sorted;
}

export async function getTopics(limit?: number): Promise<Topic[]> {
  return limit ? mockTopics.slice(0, limit) : mockTopics;
}

export async function getLatestVideoAnswers(limit?: number): Promise<VideoAnswer[]> {
  const sorted = [...mockVideoAnswers].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return limit ? sorted.slice(0, limit) : sorted;
}

export async function getDiscussions(limit?: number): Promise<Discussion[]> {
  return limit ? mockDiscussions.slice(0, limit) : mockDiscussions;
}

export async function getUpcomingSessions(limit?: number): Promise<LiveSession[]> {
  const sorted = [...mockLiveSessions].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return limit ? sorted.slice(0, limit) : sorted;
}
