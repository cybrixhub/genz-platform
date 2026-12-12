import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, FlaskConical } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Chip } from "@/components/ui/chip";
import type { DashboardPage } from "@/config/dashboard";
import { DashboardNav } from "./dashboard-nav";

/**
 * Frame for the member dashboard, mentor portal and admin dashboard.
 *   lg and up: sticky chunky sidebar + content.
 *   phones / tablets: sticky top bar with a swipeable row of section chips.
 */
export function DashboardShell({
  label,
  pages,
  children,
}: {
  label: string;
  pages: DashboardPage[];
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17.5rem_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <div className="sticky top-0 flex h-dvh flex-col p-4">
          <div className="chunky flex min-h-0 flex-1 flex-col rounded-[1.75rem] bg-paper p-5">
            <Logo />
            <Chip tone="amber" className="mt-4 self-start">
              {label}
            </Chip>
            <div className="mt-6 min-h-0 flex-1 overflow-y-auto">
              <DashboardNav pages={pages} variant="sidebar" />
            </div>
            <PreviewNote className="mt-4" />
            <Link
              href="/"
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl px-2 py-2 font-display text-sm font-bold hover:bg-cloud"
            >
              <ArrowLeft className="size-4" strokeWidth={2.75} aria-hidden="true" />
              Back to site
            </Link>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-40 border-b-[2.5px] border-ink bg-cloud/95 px-4 pt-3 backdrop-blur sm:px-6 lg:hidden">
          <div className="flex items-center justify-between gap-3 pb-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <Logo />
              <span className="hidden min-[420px]:block">
                <Chip tone="amber" className="whitespace-nowrap">
                  {label}
                </Chip>
              </span>
            </div>
            <Link
              href="/"
              aria-label="Back to site"
              className="chunky-sm inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-paper"
            >
              <ArrowLeft className="size-5" strokeWidth={2.75} aria-hidden="true" />
            </Link>
          </div>
          <DashboardNav pages={pages} variant="rail" />
        </header>

        <main id="main" className="px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-10">
          <PreviewNote className="mb-6 lg:hidden" />
          {children}
        </main>
      </div>
    </div>
  );
}

function PreviewNote({ className }: { className?: string }) {
  return (
    <p
      className={`flex items-start gap-2 rounded-2xl border-2 border-dashed border-ink bg-butter p-3 text-xs font-semibold leading-snug ${className ?? ""}`}
    >
      <FlaskConical className="mt-px size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
      <span>
        Preview with sample data. Sign-in and live actions switch on when accounts launch.
      </span>
    </p>
  );
}
