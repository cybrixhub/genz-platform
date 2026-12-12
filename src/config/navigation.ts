import type { NavItem } from "@/types";

export const mainNav: NavItem[] = [
  { label: "Explore", href: "/topics" },
  { label: "Mentors", href: "/mentors" },
  { label: "Questions", href: "/questions" },
  { label: "About", href: "/about" },
];

export const authNav = {
  login: { label: "Log in", href: "/login" },
  register: { label: "Create account", href: "/register" },
  ask: { label: "Ask a Question", href: "/questions/ask" },
  mentorLogin: { label: "Mentor login", href: "/mentor" },
} as const;

export const footerNav: { title: string; links: NavItem[] }[] = [
  {
    title: "Platform",
    links: [
      { label: "Explore topics", href: "/topics" },
      { label: "Mentors", href: "/mentors" },
      { label: "Questions", href: "/questions" },
      { label: "Ask a Question", href: "/questions/ask" },
    ],
  },
  {
    title: "Accounts",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Create account", href: "/register" },
      { label: "Mentor login", href: "/mentor" },
    ],
  },
  {
    title: "Ask GenZ",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Privacy Policy", href: "/privacy" },
    ],
  },
];
