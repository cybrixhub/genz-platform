/**
 * Domain types, aligned with the Ask GenZ requirements document.
 * The data layer (src/lib/data) returns these; Supabase replaces mock data later.
 */

export type ID = string;

/** RBAC roles from the requirements (section 11). */
export type UserRole = "super_admin" | "admin" | "moderator" | "mentor" | "member" | "guest";

export interface NavItem {
  label: string;
  href: string;
}

/** Visual tone used for chunky colour blocks. */
export type Tone = "violet" | "cyan" | "amber" | "bubblegum" | "ink" | "paper";

export type CategoryIcon =
  | "sparkles"
  | "landmark"
  | "users"
  | "brain"
  | "cpu"
  | "graduation"
  | "heart"
  | "flag";

/** The eight topic categories (section 3), each with its subtopics. */
export interface Category {
  id: ID;
  slug: string;
  /** Section letter from the requirements, A–H. */
  letter: string;
  name: string;
  shortName: string;
  description: string;
  icon: CategoryIcon;
  tone: Tone;
  subtopics: string[];
}

export interface Mentor {
  id: ID;
  slug: string;
  name: string;
  title: string;
  intro: string;
  qualifications: string;
  categorySlugs: string[];
  expertise: string[];
  publishedVideos: number;
  verified: boolean;
  tone: Tone;
}

/** Question lifecycle (section 5). */
export type QuestionStatus =
  | "submitted"
  | "under_review"
  | "assigned"
  | "accepted"
  | "in_progress"
  | "answer_submitted"
  | "admin_review"
  | "published"
  | "closed";

export interface Question {
  id: ID;
  /** Public question ID shown to the asker, e.g. AG-10482. */
  code: string;
  slug: string;
  title: string;
  excerpt: string;
  categorySlug: string;
  subtopic: string;
  /** Null when the question was asked anonymously. */
  askedBy: string | null;
  mentorName: string | null;
  status: QuestionStatus;
  discussionCount: number;
  views: number;
  askedAt: string;
}

export interface VideoAnswer {
  id: ID;
  slug: string;
  title: string;
  mentorName: string;
  categorySlug: string;
  durationSeconds: number;
  views: number;
  tone: Tone;
  publishedAt: string;
}

export interface Discussion {
  id: ID;
  slug: string;
  title: string;
  categorySlug: string;
  replies: number;
  participants: { name: string; tone: Tone }[];
  mentorJoined: boolean;
  lastActivityAt: string;
}

export interface LiveSession {
  id: ID;
  slug: string;
  title: string;
  hostName: string;
  hostTitle: string;
  categorySlug: string;
  startsAt: string;
  durationMinutes: number;
  tone: Tone;
}

export interface Testimonial {
  id: ID;
  quote: string;
  name: string;
  detail: string;
  tone: Tone;
}

/* -------------------------------------------------------------------------- */
/* Dashboards. Shapes mirror the Supabase tables in supabase/migrations.       */
/* -------------------------------------------------------------------------- */

export type AssignmentStatus = "pending" | "accepted" | "declined" | "cancelled" | "completed";
export type VideoStatus = "draft" | "submitted" | "under_review" | "approved" | "rejected" | "published";
export type Priority = "normal" | "urgent";

export interface StatusEvent {
  status: QuestionStatus;
  at: string;
}

export interface DashboardUser {
  name: string;
  handle: string;
  role: UserRole;
  tone: Tone;
}

export interface Stat {
  label: string;
  value: string;
  hint?: string;
  tone: Tone;
}

export interface AppNotification {
  id: ID;
  title: string;
  body: string;
  at: string;
  read: boolean;
}

/** A question as its asker sees it on the dashboard. */
export interface MemberQuestion {
  id: ID;
  code: string;
  title: string;
  categorySlug: string;
  subtopic: string;
  anonymous: boolean;
  status: QuestionStatus;
  mentorName: string | null;
  history: StatusEvent[];
}

export interface MemberDashboard {
  user: DashboardUser;
  stats: Stat[];
  questions: MemberQuestion[];
  notifications: AppNotification[];
  savedVideos: VideoAnswer[];
  followedMentors: Mentor[];
  interests: string[];
}

/** One assignment, as the assigned mentor sees it. */
export interface MentorAssignment {
  id: ID;
  code: string;
  title: string;
  excerpt: string;
  categorySlug: string;
  subtopic: string;
  status: AssignmentStatus;
  priority: Priority;
  dueAt: string;
  assignedAt: string;
  adminNote: string | null;
}

export interface MentorVideo {
  id: ID;
  code: string;
  title: string;
  status: VideoStatus;
  reviewNote: string | null;
  updatedAt: string;
  durationSeconds: number | null;
  views: number;
}

export interface MentorDashboard {
  user: DashboardUser;
  mentor: Mentor;
  stats: Stat[];
  performance: Stat[];
  assignments: MentorAssignment[];
  videos: MentorVideo[];
  notifications: AppNotification[];
}

export interface ReviewItem {
  id: ID;
  code: string;
  title: string;
  categorySlug: string;
  subtopic: string;
  askedBy: string | null;
  preferredMentor: string | null;
  status: QuestionStatus;
  priority: Priority;
  askedAt: string;
}

export interface AssignmentTrack {
  id: ID;
  code: string;
  title: string;
  dueAt: string;
  priority: Priority;
  mentors: { name: string; status: AssignmentStatus }[];
}

export interface VideoReviewItem {
  id: ID;
  code: string;
  title: string;
  mentorName: string;
  status: VideoStatus;
  durationSeconds: number;
  submittedAt: string;
}

export interface MentorRow {
  id: ID;
  name: string;
  title: string;
  tone: Tone;
  verified: boolean;
  active: number;
  published: number;
  avgResponseHours: number;
}

export interface ReportItem {
  id: ID;
  target: string;
  reason: string;
  reportedAt: string;
}

export interface AuditItem {
  id: ID;
  actor: string;
  action: string;
  at: string;
}

export interface AdminDashboard {
  user: DashboardUser;
  stats: Stat[];
  reviewQueue: ReviewItem[];
  assignments: AssignmentTrack[];
  videoQueue: VideoReviewItem[];
  mentors: MentorRow[];
  reports: ReportItem[];
  audit: AuditItem[];
  byStatus: { status: QuestionStatus; count: number }[];
  byCategory: { categorySlug: string; count: number }[];
}

/* Conversations (question_messages) and content management (site_blocks). */

export type MessageSender = "asker" | "mentor" | "admin";
export type MessageAudience = "everyone" | "staff";
export type ConversationViewer = MessageSender;

export interface ThreadMessage {
  id: ID;
  senderKind: MessageSender;
  /** null when the sender is an anonymous asker. */
  senderName: string | null;
  audience: MessageAudience;
  body: string;
  at: string;
}

export interface ConversationThread {
  id: ID;
  code: string;
  title: string;
  status: QuestionStatus;
  priority: Priority;
  categorySlug: string;
  anonymous: boolean;
  /** null for anonymous askers. */
  askerName: string | null;
  mentors: { name: string; tone: Tone; status: AssignmentStatus }[];
  messages: ThreadMessage[];
  unread: number;
}

export interface SiteBlock {
  id: ID;
  key: string;
  label: string;
  title: string;
  body: string;
  ctaLabel: string | null;
  ctaHref: string | null;
  isPublished: boolean;
  updatedBy: string;
  updatedAt: string;
}
