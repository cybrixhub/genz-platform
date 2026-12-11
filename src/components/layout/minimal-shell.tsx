import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";

/**
 * Lightweight shell for auth screens and the not-yet-built portals.
 * Each portal gets its own full layout (sidebar, role guard) in later phases.
 */
export function MinimalShell({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <>
      <header className="border-b border-line bg-cloud">
        <Container className="flex h-[4.5rem] items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo />
            {label ? (
              <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-ink-muted ring-1 ring-line">
                {label}
              </span>
            ) : null}
          </div>
          <Link href="/" className="text-sm font-semibold text-ink-muted hover:text-ink">
            Back to site
          </Link>
        </Container>
      </header>
      <main id="main" className="flex flex-1 items-start justify-center px-5 py-16 sm:py-24">
        {children}
      </main>
    </>
  );
}
