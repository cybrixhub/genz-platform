import type { NavItem } from "@/types";

/** Primary navigation shown in the public navbar. */
export const mainNav: NavItem[] = [
  { label: "Explore", href: "/topics" },
  { label: "Mentors", href: "/mentors" },
  { label: "Questions", href: "/questions" },
  { label: "About", href: "/about" },
];

export const authNav = {
  login: { label: "Log in", href: "/login" },
  register: { label: "Create account", href: "/register" },
  ask: { label: "Ask a question", href: "/questions/ask" },
} as const;

export const footerNav: { title: string; links: NavItem[] }[] = [
  {
    title: "Platform",
    links: [
      { label: "Explore topics", href: "/topics" },
      { label: "Find a mentor", href: "/mentors" },
      { label: "Browse questions", href: "/questions" },
      { label: "Ask a question", href: "/questions/ask" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Create account", href: "/register" },
      { label: "Your dashboard", href: "/dashboard" },
      { label: "Mentor portal", href: "/mentor" },
    ],
  },
  {
    title: "Company",
    links: [{ label: "About", href: "/about" }],
  },
];
