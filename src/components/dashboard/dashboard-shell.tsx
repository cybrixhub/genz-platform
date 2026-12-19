import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Chip } from "@/components/ui/chip";
import type { DashboardPage } from "@/config/dashboard";
import { DashboardNav } from "./dashboard-nav";

/**
 * Frame for the member dashboard, mentor portal and admin dashboard.
 *   lg and up: fixed sidebar + content.
 *   phones / tablets: sticky top bar with a swipeable row of section chips.
 */
export function DashboardShell({
  label,
  pages,
  account,
  children,
}: {
  label: string;
  pages: DashboardPage[];
  /** The signed-in person and a log-out button. */
  account?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <div className="sticky top-0 flex h-dvh flex-col border-r border-line bg-paper p-5">
          <Logo />
          <p className="mt-5 px-3 text-sm text-ink-muted">{label}</p>
          <div className="mt-2 min-h-0 flex-1 overflow-y-auto">
            <DashboardNav pages={pages} variant="sidebar" />
          </div>
          {account ? <div className="mt-4">{account}</div> : null}
          <Link
            href="/"
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl px-2 py-2 text-sm font-semibold hover:bg-cloud"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to site
          </Link>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-40 border-b border-line bg-paper px-4 pt-3 sm:px-6 lg:hidden">
          <div className="flex items-center justify-between gap-3 pb-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <Logo />
              <span className="hidden min-[420px]:block">
                <Chip className="whitespace-nowrap">{label}</Chip>
              </span>
            </div>
            <Link
              href="/"
              aria-label="Back to site"
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-cloud"
            >
              <ArrowLeft className="size-5" aria-hidden="true" />
            </Link>
          </div>
          <DashboardNav pages={pages} variant="rail" />
        </header>

        <main id="main" className="px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-8">
          {account ? <div className="mb-6 lg:hidden">{account}</div> : null}
          {children}
        </main>
      </div>
    </div>
  );
}