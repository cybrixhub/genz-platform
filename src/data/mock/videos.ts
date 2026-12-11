/**
 * ⚠️ MOCK DATA: sample video answers. No real video files exist yet;
 * thumbnails are drawn with CSS. Storage/streaming arrives in a later phase.
 */
import type { VideoAnswer } from "@/types";

export const mockVideoAnswers: VideoAnswer[] = [
  {
    id: "v_01",
    slug: "cs-degree-and-ai",
    title: "What AI really changes for junior developers",
    mentorName: "Rohan Mehta",
    mentorHeadline: "Software engineer",
    topic: "Careers",
    durationSeconds: 412,
    views: 48200,
    accent: "cyan",
    publishedAt: "2026-12-10T10:00:00Z",
  },
  {
    id: "v_02",
    slug: "procrastination-is-not-laziness",
    title: "Procrastination isn't laziness: a 3-step reset",
    mentorName: "Dr. Lena Hoffmann",
    mentorHeadline: "Clinical psychologist",
    topic: "Wellbeing",
    durationSeconds: 296,
    views: 91500,
    accent: "amber",
    publishedAt: "2026-12-09T14:00:00Z",
  },
  {
    id: "v_03",
    slug: "portfolio-from-zero",
    title: "Building a portfolio from zero client work",
    mentorName: "Amara Okafor",
    mentorHeadline: "Product designer",
    topic: "Design",
    durationSeconds: 538,
    views: 27300,
    accent: "violet",
    publishedAt: "2026-12-08T09:00:00Z",
  },
];
