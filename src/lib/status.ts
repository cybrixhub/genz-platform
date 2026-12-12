import type { AssignmentStatus, QuestionStatus, Tone, VideoStatus } from "@/types";

/** Labels and tones for the nine question statuses in the requirements. */
export const questionStatus: Record<QuestionStatus, { label: string; tone: Tone; step: number }> = {
  submitted: { label: "Submitted", tone: "paper", step: 1 },
  under_review: { label: "Under review", tone: "paper", step: 2 },
  assigned: { label: "Assigned to mentor", tone: "amber", step: 3 },
  accepted: { label: "Accepted by mentor", tone: "amber", step: 4 },
  in_progress: { label: "In progress", tone: "bubblegum", step: 5 },
  answer_submitted: { label: "Answer submitted", tone: "cyan", step: 6 },
  admin_review: { label: "Under admin review", tone: "cyan", step: 7 },
  published: { label: "Answer published", tone: "violet", step: 8 },
  closed: { label: "Closed", tone: "ink", step: 9 },
};

/** Steps a question passes through on the way to a published answer. */
export const QUESTION_STEPS = 8;

export const videoStatus: Record<VideoStatus, { label: string; tone: Tone }> = {
  draft: { label: "Draft", tone: "paper" },
  submitted: { label: "Submitted", tone: "amber" },
  under_review: { label: "Under review", tone: "cyan" },
  approved: { label: "Approved", tone: "violet" },
  rejected: { label: "Changes requested", tone: "bubblegum" },
  published: { label: "Published", tone: "ink" },
};

export const assignmentStatus: Record<AssignmentStatus, { label: string; tone: Tone }> = {
  pending: { label: "Waiting for reply", tone: "amber" },
  accepted: { label: "Accepted", tone: "cyan" },
  declined: { label: "Declined", tone: "paper" },
  cancelled: { label: "Cancelled", tone: "paper" },
  completed: { label: "Completed", tone: "violet" },
};
