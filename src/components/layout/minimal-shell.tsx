import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Chip } from "@/components/ui/chip";

/** Shell for auth screens and portals that aren't built yet. */
export function MinimalShell({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <>
      <header className="px-3 pt-3 sm:px-5 sm:pt-4">
        <div className="chunky mx-auto flex h-[4.25rem] max-w-7xl items-center justify-between rounded-[1.4rem] bg-paper px-5">
          <div className="flex items-center gap-3">
            <Logo />
            {label ? <Chip tone="amber">{label}</Chip> : null}
          </div>
          <Link href="/" className="-mr-2 rounded-xl px-2 py-2.5 font-display text-sm font-bold hover:underline">
            Back to site
          </Link>
        </div>
      </header>
      <main id="main" className="bg-grid flex flex-1 items-start justify-center px-5 py-14 sm:py-20">
        {children}
      </main>
    </>
  );
}
