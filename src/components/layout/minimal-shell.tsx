import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";

/** Shell for auth screens and the 404 page. */
export function MinimalShell({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="border-b border-line bg-paper">
        <Container className="flex h-16 items-center justify-between">
          <Logo />
          <Link href="/" className="-mr-3 rounded-full px-3 py-2.5 text-[0.9375rem] font-medium hover:bg-cloud">
            Back to site
          </Link>
        </Container>
      </header>
      <main id="main" className="flex flex-1 items-start justify-center px-5 py-10 sm:py-16">
        {children}
      </main>
    </>
  );
}
