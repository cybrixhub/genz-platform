/**
 * ⚠️ MOCK DATA: sample questions for UI development only.
 * Timestamps are relative to MOCK_NOW so the page renders deterministically.
 */
import type { Question } from "@/types";

export const MOCK_NOW = new Date("2026-12-11T12:00:00Z");

export const mockQuestions: Question[] = [
  {
    id: "q_01",
    slug: "is-a-cs-degree-still-worth-it",
    title: "Is a computer science degree still worth it if AI can write most code?",
    excerpt: "I'm choosing my major next semester and everyone has a different opinion. What actually changes for junior developers?",
    topic: "Careers",
    author: { name: "Jordan Lee", handle: "jordanl", accent: "cyan" },
    upvotes: 1284,
    answerCount: 18,
    hasVideoAnswer: true,
    askedAt: "2026-12-11T09:40:00Z",
  },
  {
    id: "q_02",
    slug: "how-do-i-stop-procrastinating",
    title: "How do I stop procrastinating when the deadline is weeks away?",
    excerpt: "I only start working the night before. I know it's bad, but planning apps haven't helped.",
    topic: "Study skills",
    author: { name: "Priya Nair", handle: "priya.n", accent: "violet" },
    upvotes: 962,
    answerCount: 24,
    hasVideoAnswer: true,
    askedAt: "2026-12-11T06:15:00Z",
  },
  {
    id: "q_03",
    slug: "first-salary-what-should-i-do",
    title: "I just got my first salary. What should I actually do with it?",
    excerpt: "Savings, investing, paying off my phone? I don't want to waste the first real money I've earned.",
    topic: "Money",
    author: { name: "Diego Santos", handle: "diegos", accent: "amber" },
    upvotes: 741,
    answerCount: 11,
    hasVideoAnswer: false,
    askedAt: "2026-12-10T21:05:00Z",
  },
  {
    id: "q_04",
    slug: "portfolio-without-experience",
    title: "How do I build a design portfolio when I have no client work?",
    excerpt: "Every internship asks for a portfolio, but I can't get experience without one.",
    topic: "Design",
    author: { name: "Hana Kim", handle: "hanakim", accent: "violet" },
    upvotes: 538,
    answerCount: 9,
    hasVideoAnswer: true,
    askedAt: "2026-12-10T15:30:00Z",
  },
  {
    id: "q_05",
    slug: "gap-year-good-idea",
    title: "Will a gap year hurt my chances later, or is that a myth?",
    excerpt: "I want to work and travel for a year before university. My parents think I'll never go back.",
    topic: "Education",
    author: { name: "Noah Williams", handle: "noahw", accent: "midnight" },
    upvotes: 417,
    answerCount: 14,
    hasVideoAnswer: false,
    askedAt: "2026-12-09T18:20:00Z",
  },
];
