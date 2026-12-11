/**
 * ⚠️ MOCK DATA: topic taxonomy and counts for UI development only.
 */
import type { Topic } from "@/types";

export const mockTopics: Topic[] = [
  { id: "t_01", slug: "careers", name: "Careers", description: "Jobs, internships, interviews and first steps.", icon: "briefcase", questionCount: 4820, mentorCount: 86 },
  { id: "t_02", slug: "coding", name: "Coding", description: "Languages, projects, debugging and how to learn.", icon: "code", questionCount: 3915, mentorCount: 64 },
  { id: "t_03", slug: "wellbeing", name: "Wellbeing", description: "Stress, sleep, focus and relationships.", icon: "heart", questionCount: 2760, mentorCount: 31 },
  { id: "t_04", slug: "money", name: "Money", description: "Budgeting, first salaries, saving and debt.", icon: "calculator", questionCount: 2140, mentorCount: 27 },
  { id: "t_05", slug: "design", name: "Design", description: "Portfolios, tools, critique and creative careers.", icon: "palette", questionCount: 1680, mentorCount: 38 },
  { id: "t_06", slug: "startups", name: "Startups", description: "Ideas, validation, funding and building teams.", icon: "rocket", questionCount: 1420, mentorCount: 22 },
  { id: "t_07", slug: "study-skills", name: "Study skills", description: "Exams, note-taking and staying motivated.", icon: "graduation", questionCount: 3310, mentorCount: 45 },
  { id: "t_08", slug: "data-ai", name: "Data & AI", description: "Machine learning, statistics and using AI well.", icon: "brain", questionCount: 2290, mentorCount: 29 },
  { id: "t_09", slug: "society", name: "Society", description: "Politics, policy, law and how the world works.", icon: "landmark", questionCount: 980, mentorCount: 17 },
  { id: "t_10", slug: "study-abroad", name: "Study abroad", description: "Applications, visas and living somewhere new.", icon: "globe", questionCount: 1150, mentorCount: 19 },
];
