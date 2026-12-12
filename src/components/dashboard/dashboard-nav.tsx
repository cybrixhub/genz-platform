"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Bookmark,
  ClipboardCheck,
  Clapperboard,
  Flag,
  GaugeCircle,
  History,
  Inbox,
  LayoutGrid,
  MessageCircleQuestion,
  MessagesSquare,
  PenLine,
  Quote,
  Radio,
  Shapes,
  TrendingUp,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { DashboardIcon, DashboardPage, DashboardSection } from "@/config/dashboard";
import { cn } from "@/lib/utils";

const icons: Record<DashboardIcon, LucideIcon> = {
  layoutGrid: LayoutGrid,
  messageCircleQuestion: MessageCircleQuestion,
  messagesSquare: MessagesSquare,
  bell: Bell,
  bookmark: Bookmark,
  usersRound: UsersRound,
  inbox: Inbox,
  clapperboard: Clapperboard,
  trendingUp: TrendingUp,
  userRound: UserRound,
  gaugeCircle: GaugeCircle,
  clipboardCheck: ClipboardCheck,
  flag: Flag,
  history: History,
  penLine: PenLine,
  shapes: Shapes,
  radio: Radio,
  quote: Quote,
};

function NavIcon({ name, className }: { name: DashboardIcon; className?: string }) {
  const Icon = icons[name];
  return <Icon className={className} strokeWidth={2.75} aria-hidden="true" />;
}

/**
 * Highlights the section currently in view (scroll spy). The result is tied to
 * the page it was measured on, so it resets when the page changes.
 */
function useActiveSection(page: string, sections: DashboardSection[]) {
  const [spied, setSpied] = useState<{ page: string; id: string } | null>(null);

  useEffect(() => {
    const targets = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setSpied({ page, id: visible[0].target.id });
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, [page, sections]);

  return spied?.page === page ? spied.id : null;
}

/**
 * Portal navigation: page links, plus the open page's sections.
 * `sidebar` on large screens; `rail` is the swipeable chip row on phones.
 */
export function DashboardNav({ pages, variant }: { pages: DashboardPage[]; variant: "sidebar" | "rail" }) {
  const pathname = usePathname();
  const current = pages.find((p) => p.href === pathname);
  const sections = current?.sections ?? [];
  const active = useActiveSection(pathname, sections);
  const listRef = useRef<HTMLUListElement>(null);

  // Keep the active chip in view in the phone rail.
  useEffect(() => {
    if (variant !== "rail" || !active) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-id="${active}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [active, variant]);

  if (variant === "rail") {
    const chip = "inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3.5 py-2 font-display text-xs font-bold";
    return (
      <nav aria-label="Dashboard">
        <ul
          ref={listRef}
          className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden"
        >
          {pages.map((page) => (
            <li key={page.href} className="shrink-0">
              <Link
                href={page.href}
                aria-current={page.href === pathname ? "page" : undefined}
                className={cn(chip, page.href === pathname ? "bg-amber text-ink" : "bg-paper text-ink")}
              >
                <NavIcon name={page.icon} className="size-3.5" />
                {page.label}
              </Link>
            </li>
          ))}
          {sections.length ? <li aria-hidden="true" className="h-6 w-0.5 shrink-0 rounded-full bg-ink/25" /> : null}
          {sections.map((section) => (
            <li key={section.id} data-id={section.id} className="shrink-0">
              <a
                href={`#${section.id}`}
                aria-current={active === section.id ? "location" : undefined}
                className={cn(chip, active === section.id ? "bg-ink text-paper" : "border-ink/30 bg-paper text-ink")}
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="Dashboard">
      <ul className="grid gap-1.5">
        {pages.map((page) => {
          const open = page.href === pathname;
          return (
            <li key={page.href}>
              <Link
                href={page.href}
                aria-current={open ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border-2 px-3 py-2.5 font-display text-sm font-bold transition-colors",
                  open ? "border-ink bg-amber text-ink" : "border-transparent text-ink hover:border-ink hover:bg-cloud",
                )}
              >
                <NavIcon name={page.icon} className="size-[1.15rem]" />
                {page.label}
              </Link>
              {open && page.sections.length ? (
                <ul className="mb-2 ml-[1.35rem] mt-1.5 grid gap-0.5 border-l-2 border-ink/15 pl-3">
                  {page.sections.map((section) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        aria-current={active === section.id ? "location" : undefined}
                        className={cn(
                          "flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-semibold transition-colors",
                          active === section.id ? "bg-ink text-paper" : "text-ink-soft hover:bg-cloud hover:text-ink",
                        )}
                      >
                        <NavIcon name={section.icon} className="size-4" />
                        {section.label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
