/**
 * Domain types. These mirror the planned PostgreSQL schema so the mock
 * data layer can be swapped for Supabase queries without touching the UI.
 */

export type ID = string;

/** Roles planned for RBAC (enforced later via Supabase RLS). */
export type UserRole = "member" | "mentor" | "admin";

export interface NavItem {
  label: string;
  href: string;
}

export type TopicIcon =
  | "brain"
  | "code"
  | "briefcase"
  | "heart"
  | "palette"
  | "landmark"
  | "calculator"
  | "globe"
  | "rocket"
  | "graduation";

export interface Topic {
  id: ID;
  slug: string;
  name: string;
  description: string;
  icon: TopicIcon;
  questionCount: number;
  mentorCount: number;
}

export interface Mentor {
  id: ID;
  slug: string;
  name: string;
  headline: string;
  organization: string;
  bio: string;
  topics: string[];
  rating: number;
  answerCount: number;
  /** Typical response time, in hours. */
  responseHours: number;
  verified: boolean;
  /** Visual accent used for the initials avatar. */
  accent: Accent;
}

export type Accent = "violet" | "cyan" | "amber" | "midnight";

export interface AuthorSummary {
  name: string;
  handle: string;
  accent: Accent;
}

export interface Question {
  id: ID;
  slug: string;
  title: string;
  excerpt: string;
  topic: string;
  author: AuthorSummary;
  upvotes: number;
  answerCount: number;
  hasVideoAnswer: boolean;
  /** ISO timestamp. */
  askedAt: string;
}

export interface VideoAnswer {
  id: ID;
  slug: string;
  title: string;
  mentorName: string;
  mentorHeadline: string;
  topic: string;
  /** Duration in seconds. */
  durationSeconds: number;
  views: number;
  accent: Accent;
  publishedAt: string;
}

export interface Discussion {
  id: ID;
  slug: string;
  title: string;
  topic: string;
  replyCount: number;
  participants: AuthorSummary[];
  lastActivityAt: string;
  pinnedByMentor: boolean;
}

export type SessionFormat = "AMA" | "Workshop" | "Panel";

export interface LiveSession {
  id: ID;
  slug: string;
  title: string;
  hostName: string;
  hostHeadline: string;
  format: SessionFormat;
  /** ISO timestamp (UTC). */
  startsAt: string;
  durationMinutes: number;
  seatsTotal: number;
  seatsTaken: number;
}
