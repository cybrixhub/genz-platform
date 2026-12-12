/**
 * ⚠️ MOCK DATA: video answers, discussions, live sessions and testimonials
 * for UI development only. People and quotes are fictional.
 */
import type { Discussion, LiveSession, Testimonial, VideoAnswer } from "@/types";

export const mockVideoAnswers: VideoAnswer[] = [
  {
    id: "v_01",
    slug: "god-and-suffering",
    title: "If God exists, why suffering?",
    mentorName: "Dr. Usman Farooq",
    categorySlug: "religion-faith-spirituality",
    durationSeconds: 754,
    views: 18400,
    tone: "violet",
    publishedAt: "2026-12-10T10:00:00Z",
  },
  {
    id: "v_02",
    slug: "overthinking-reset",
    title: "Overthinking? Try this 3-step reset",
    mentorName: "Mahnoor Qureshi",
    categorySlug: "psychology-personal-development",
    durationSeconds: 486,
    views: 15800,
    tone: "cyan",
    publishedAt: "2026-12-09T14:00:00Z",
  },
  {
    id: "v_03",
    slug: "ai-and-your-career",
    title: "Will AI take your job? An honest answer",
    mentorName: "Zainab Hussain",
    categorySlug: "science-technology-modern-world",
    durationSeconds: 612,
    views: 12100,
    tone: "bubblegum",
    publishedAt: "2026-12-08T09:00:00Z",
  },
  {
    id: "v_04",
    slug: "capitalism-explained",
    title: "Capitalism explained in 10 minutes",
    mentorName: "Prof. Faisal Rehman",
    categorySlug: "ideologies-political-philosophy",
    durationSeconds: 598,
    views: 9700,
    tone: "amber",
    publishedAt: "2026-12-07T09:00:00Z",
  },
];

export const mockDiscussions: Discussion[] = [
  {
    id: "d_01",
    slug: "can-science-and-faith-coexist",
    title: "Can science and faith actually coexist, or do we have to pick one?",
    categorySlug: "religion-faith-spirituality",
    replies: 389,
    participants: [
      { name: "Ayesha M", tone: "violet" },
      { name: "Bilal K", tone: "cyan" },
      { name: "Noor F", tone: "amber" },
    ],
    mentorJoined: true,
    lastActivityAt: "2026-12-11T11:20:00Z",
  },
  {
    id: "d_02",
    slug: "is-social-media-making-us-lonely",
    title: "Is social media making our generation lonelier?",
    categorySlug: "culture-society",
    replies: 256,
    participants: [
      { name: "Hassan A", tone: "bubblegum" },
      { name: "Mehak R", tone: "violet" },
      { name: "Taha S", tone: "cyan" },
    ],
    mentorJoined: false,
    lastActivityAt: "2026-12-11T10:05:00Z",
  },
  {
    id: "d_03",
    slug: "freedom-of-expression-limits",
    title: "Freedom of expression: where should the line be?",
    categorySlug: "ideologies-political-philosophy",
    replies: 412,
    participants: [
      { name: "Fatima Z", tone: "amber" },
      { name: "Umer N", tone: "violet" },
      { name: "Hiba Q", tone: "bubblegum" },
    ],
    mentorJoined: true,
    lastActivityAt: "2026-12-11T08:45:00Z",
  },
];

export const mockLiveSessions: LiveSession[] = [
  {
    id: "s_01",
    slug: "ask-an-atheism-expert",
    title: "Ask an Atheism Expert",
    hostName: "Dr. Usman Farooq",
    hostTitle: "Philosopher of religion",
    categorySlug: "religion-faith-spirituality",
    startsAt: "2026-12-15T15:00:00Z",
    durationMinutes: 60,
    tone: "violet",
  },
  {
    id: "s_02",
    slug: "understanding-capitalism",
    title: "Understanding Capitalism",
    hostName: "Prof. Faisal Rehman",
    hostTitle: "Political economist",
    categorySlug: "ideologies-political-philosophy",
    startsAt: "2026-12-17T14:00:00Z",
    durationMinutes: 75,
    tone: "amber",
  },
  {
    id: "s_03",
    slug: "gen-z-and-social-media",
    title: "Gen Z and Social Media",
    hostName: "Dr. Kamran Malik",
    hostTitle: "Sociologist",
    categorySlug: "culture-society",
    startsAt: "2026-12-19T16:00:00Z",
    durationMinutes: 60,
    tone: "bubblegum",
  },
  {
    id: "s_04",
    slug: "the-future-of-pakistan",
    title: "The Future of Pakistan",
    hostName: "Dr. Kamran Malik",
    hostTitle: "Sociologist",
    categorySlug: "pakistan-contemporary-issues",
    startsAt: "2026-12-21T15:00:00Z",
    durationMinutes: 90,
    tone: "cyan",
  },
];

export const mockTestimonials: Testimonial[] = [
  {
    id: "t_01",
    quote: "I asked something I couldn't ask anyone at home. The answer was respectful and actually made me think.",
    name: "Anonymous",
    detail: "Asked about Religious Doubts",
    tone: "violet",
  },
  {
    id: "t_02",
    quote: "The overthinking video was 8 minutes and it helped more than a year of scrolling advice reels.",
    name: "Areeba, 19",
    detail: "Student, Lahore",
    tone: "cyan",
  },
  {
    id: "t_03",
    quote: "Finally someone explained capitalism and socialism without telling me which side to hate.",
    name: "Hamza, 22",
    detail: "Graduate, Karachi",
    tone: "amber",
  },
];
