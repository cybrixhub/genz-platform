/**
 * Domain types, aligned with the Ask GenZ requirements document.
 * The data layer (src/lib/data) maps Supabase rows into these shapes.
 */

export type ID = string;

/** RBAC roles from the requirements (section 11). */
export type UserRole = "super_admin" | "admin" | "moderator" | "mentor" | "member" | "guest";

export interface NavItem {
  label: string;
  href: string;
}

/** Visual tone key for people and topics; the look lives in lib/tones.ts. */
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
  /** Profile picture (https), or null for initials. */
  avatarUrl: string | null;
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

/** A public question with its published answers, for the question page. */
export interface QuestionDetail extends Question {
  body: string;
  answers: VideoAnswer[];
}

export interface VideoAnswer {
  id: ID;
  /** The answered question's slug: the video lives on its page. */
  slug: string;
  title: string;
  description: string;
  mentorName: string;
  mentorSlug: string | null;
  categorySlug: string;
  durationSeconds: number | null;
  views: number;
  tone: Tone;
  publishedAt: string;
  /** 11-character YouTube ID, or null when the link isn't a YouTube video. */
  youtubeId: string | null;
  questionCode: string;
  questionTitle: string;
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
  kind: string;
  title: string;
  body: string;
  at: string;
  read: boolean;
  questionId: string | null;
}

/** A question as its asker sees it on the dashboard. */
export interface MemberQuestion {
  id: ID;
  slug: string;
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
  /** The member's latest mentor application, if they applied. */
  mentorApplication: {
    status: ApplicationStatus;
    title: string;
    submittedAt: string;
    reviewedAt: string | null;
    reviewNote: string | null;
  } | null;
  /** A section that couldn't load, with the reason, shown in place of its content. */
  sectionErrors: Partial<Record<"saved" | "following" | "application", string>>;
}

/** One assignment, as the assigned mentor sees it. */
export interface MentorAssignment {
  id: ID;
  questionId: ID;
  code: string;
  title: string;
  excerpt: string;
  categorySlug: string;
  subtopic: string;
  status: AssignmentStatus;
  priority: Priority;
  dueAt: string | null;
  assignedAt: string;
  adminNote: string | null;
  /** Set once the mentor has started a video for this question. */
  videoId: ID | null;
}

export interface MentorVideo {
  id: ID;
  questionId: ID;
  questionSlug: string;
  code: string;
  title: string;
  description: string;
  videoUrl: string | null;
  status: VideoStatus;
  reviewNote: string | null;
  updatedAt: string;
  durationSeconds: number | null;
  views: number;
}

export interface MentorDashboard {
  user: DashboardUser;
  /** Null until an admin creates the mentor profile. */
  mentor: Mentor | null;
  /** Short bio from the account profile. */
  bio: string;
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
  excerpt: string;
  isPublic: boolean;
  categorySlug: string;
  subtopic: string;
  askedBy: string | null;
  preferredMentor: string | null;
  status: QuestionStatus;
  priority: Priority;
  askedAt: string;
}

export interface AssignmentTrack {
  /** The question's ID. */
  id: ID;
  code: string;
  title: string;
  dueAt: string | null;
  priority: Priority;
  status: QuestionStatus;
  mentors: { assignmentId: ID; mentorId: ID; name: string; status: AssignmentStatus; declineReason: string | null }[];
}

export interface VideoReviewItem {
  id: ID;
  code: string;
  title: string;
  mentorName: string;
  status: VideoStatus;
  durationSeconds: number | null;
  submittedAt: string;
  description: string;
  youtubeId: string | null;
  videoUrl: string | null;
  questionTitle: string;
}

export interface MentorRow {
  id: ID;
  name: string;
  title: string;
  tone: Tone;
  verified: boolean;
  active: number;
  published: number;
  /** null until the mentor has answered an assignment. */
  avgResponseHours: number | null;
  listed: boolean;
  slug: string;
  /** false while a super admin has paused this mentor (role back to member). */
  isActive: boolean;
}

export interface ReportItem {
  id: ID;
  targetType: string;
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
  /** Only super admins review mentor applications. */
  canReviewApplications: boolean;
  applications: MentorApplicationItem[];
  members: MemberRow[];
  /** Mentors an admin can assign, with their topics. */
  mentorOptions: { id: ID; name: string; categorySlugs: string[]; listed: boolean }[];
}

export type ApplicationStatus = "pending" | "approved" | "rejected";

export interface MentorApplicationItem {
  id: ID;
  applicantName: string;
  applicantHandle: string | null;
  applicantTone: Tone;
  applicantRole: UserRole;
  email: string | null;
  title: string;
  qualifications: string;
  statement: string;
  socials: { label: string; url: string }[];
  categorySlugs: string[];
  submittedAt: string;
  status: ApplicationStatus;
  reviewNote: string | null;
  reviewedAt: string | null;
  reviewerName: string | null;
}

export interface MemberRow {
  id: ID;
  name: string;
  handle: string | null;
  role: UserRole;
  tone: Tone;
  joinedAt: string;
  onboarded: boolean;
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
  /** Written by the person viewing the thread. */
  mine: boolean;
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
  /** Newest activity, for sorting the chat list. */
  lastAt: string;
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
