/** Icon keys; the client nav maps them to lucide icons (functions can't cross to the client). */
export type DashboardIcon =
  | "layoutGrid"
  | "messageCircleQuestion"
  | "messagesSquare"
  | "bell"
  | "bookmark"
  | "usersRound"
  | "inbox"
  | "clapperboard"
  | "trendingUp"
  | "userRound"
  | "gaugeCircle"
  | "clipboardCheck"
  | "flag"
  | "history"
  | "penLine"
  | "shapes"
  | "radio"
  | "quote";

/** An in-page section (anchor target) of a dashboard page. */
export interface DashboardSection {
  label: string;
  id: string;
  icon: DashboardIcon;
}

/** A page of a portal. Its sections appear under it while it is open. */
export interface DashboardPage {
  label: string;
  href: string;
  icon: DashboardIcon;
  sections: DashboardSection[];
}

export const memberPages: DashboardPage[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: "layoutGrid",
    sections: [
      { label: "My questions", id: "questions", icon: "messageCircleQuestion" },
      { label: "Notifications", id: "notifications", icon: "bell" },
      { label: "Saved videos", id: "saved", icon: "bookmark" },
      { label: "Following", id: "following", icon: "usersRound" },
    ],
  },
  { label: "Messages", href: "/dashboard/messages", icon: "messagesSquare", sections: [] },
];

export const mentorPages: DashboardPage[] = [
  {
    label: "Dashboard",
    href: "/mentor",
    icon: "layoutGrid",
    sections: [
      { label: "Assignments", id: "assignments", icon: "inbox" },
      { label: "My videos", id: "videos", icon: "clapperboard" },
      { label: "Performance", id: "performance", icon: "trendingUp" },
      { label: "Notifications", id: "notifications", icon: "bell" },
      { label: "Profile", id: "profile", icon: "userRound" },
    ],
  },
  { label: "Messages", href: "/mentor/messages", icon: "messagesSquare", sections: [] },
];

export const adminPages: DashboardPage[] = [
  {
    label: "Overview",
    href: "/admin",
    icon: "gaugeCircle",
    sections: [
      { label: "Review queue", id: "review", icon: "clipboardCheck" },
      { label: "Assignments", id: "assignments", icon: "inbox" },
      { label: "Video review", id: "videos", icon: "clapperboard" },
      { label: "Mentors", id: "mentors", icon: "usersRound" },
      { label: "Applications", id: "applications", icon: "clipboardCheck" },
      { label: "Accounts", id: "members", icon: "userRound" },
      { label: "Reports", id: "reports", icon: "flag" },
      { label: "Audit log", id: "audit", icon: "history" },
    ],
  },
  { label: "Messages", href: "/admin/messages", icon: "messagesSquare", sections: [] },
  {
    label: "Content",
    href: "/admin/content",
    icon: "penLine",
    sections: [
      { label: "Site text", id: "site-text", icon: "penLine" },
      { label: "Topics", id: "topics", icon: "shapes" },
      { label: "Live sessions", id: "sessions", icon: "radio" },
      { label: "Discussions", id: "discussions", icon: "messagesSquare" },
      { label: "Testimonials", id: "testimonials", icon: "quote" },
    ],
  },
];
