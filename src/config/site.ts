/**
 * Brand + site configuration.
 * GENZ is a temporary working name: change it here and every logo,
 * title, metadata entry and footer line updates with it.
 */
export const siteConfig = {
  name: "GENZ",
  tagline: "Ask freely. Think deeply. Learn better.",
  description:
    "GENZ is a knowledge and mentorship platform where students and young adults ask real questions, choose mentors, and learn from thoughtful video answers and discussions.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "en_US",
} as const;

export type SiteConfig = typeof siteConfig;
