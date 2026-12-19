/**
 * Brand + site configuration. Every logo, title and footer line reads from here.
 */
export const siteConfig = {
  name: "Ask GenZ",
  /** Lowercase wordmark: "ask" in violet, "genz" in ink. */
  wordmark: { lead: "ask", main: "genz" },
  tagline: "Ask Freely. Think Deeply. Learn Better.",
  description:
    "Ask GenZ is a knowledge and mentorship platform where Gen Z asks difficult questions about faith, ideology, society, psychology and life, and gets video answers from qualified mentors.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "en_US",
  /**
   * Social profiles. Leave href empty until the official accounts exist:
   * empty entries render as "coming soon" instead of linking to someone else's handle.
   */
  social: [
    { label: "YouTube", href: "" },
    { label: "Instagram", href: "" },
    { label: "TikTok", href: "" },
    { label: "X", href: "" },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
