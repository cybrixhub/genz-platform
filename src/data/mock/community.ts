/**
 * ⚠️ MOCK DATA: community discussions and live sessions for UI development only.
 */
import type { Discussion, LiveSession } from "@/types";

export const mockDiscussions: Discussion[] = [
  {
    id: "d_01",
    slug: "unpopular-study-habits",
    title: "What's a study habit that works for you but everyone says is wrong?",
    topic: "Study skills",
    replyCount: 214,
    participants: [
      { name: "Ava Chen", handle: "avac", accent: "violet" },
      { name: "Sam Ortiz", handle: "samo", accent: "cyan" },
      { name: "Leah Brown", handle: "leahb", accent: "amber" },
    ],
    lastActivityAt: "2026-12-11T11:20:00Z",
    pinnedByMentor: true,
  },
  {
    id: "d_02",
    slug: "first-job-reality-check",
    title: "First job reality check: what surprised you in your first 90 days?",
    topic: "Careers",
    replyCount: 156,
    participants: [
      { name: "Marcus Hill", handle: "marcush", accent: "midnight" },
      { name: "Isha Patel", handle: "ishap", accent: "violet" },
      { name: "Tom Becker", handle: "tomb", accent: "cyan" },
    ],
    lastActivityAt: "2026-12-11T10:05:00Z",
    pinnedByMentor: false,
  },
  {
    id: "d_03",
    slug: "ai-tools-in-class",
    title: "Should we be allowed to use AI tools on assignments? Let's argue well.",
    topic: "Data & AI",
    replyCount: 389,
    participants: [
      { name: "Zara Ahmed", handle: "zaraa", accent: "amber" },
      { name: "Ethan Clark", handle: "ethanc", accent: "violet" },
      { name: "Nia Johnson", handle: "niaj", accent: "cyan" },
    ],
    lastActivityAt: "2026-12-11T08:45:00Z",
    pinnedByMentor: true,
  },
];

export const mockLiveSessions: LiveSession[] = [
  {
    id: "s_01",
    slug: "ama-breaking-into-tech",
    title: "Breaking into tech without a perfect CV",
    hostName: "Rohan Mehta",
    hostHeadline: "Software engineer",
    format: "AMA",
    startsAt: "2026-12-15T17:00:00Z",
    durationMinutes: 60,
    seatsTotal: 300,
    seatsTaken: 231,
  },
  {
    id: "s_02",
    slug: "exam-season-without-burnout",
    title: "Exam season without burning out",
    hostName: "Dr. Lena Hoffmann",
    hostHeadline: "Clinical psychologist",
    format: "Workshop",
    startsAt: "2026-12-17T18:30:00Z",
    durationMinutes: 75,
    seatsTotal: 120,
    seatsTaken: 104,
  },
  {
    id: "s_03",
    slug: "first-salary-panel",
    title: "Your first salary: save, spend or invest?",
    hostName: "Sofía Álvarez",
    hostHeadline: "Founder & angel investor",
    format: "Panel",
    startsAt: "2026-12-19T16:00:00Z",
    durationMinutes: 60,
    seatsTotal: 250,
    seatsTaken: 88,
  },
];
