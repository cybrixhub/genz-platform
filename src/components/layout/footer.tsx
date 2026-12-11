import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";
import { footerNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="border-t border-line bg-white">
      <Container className="grid gap-12 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-5 text-[0.9375rem] leading-relaxed text-ink-muted">{siteConfig.tagline}</p>
          <p className="mt-3 text-sm leading-relaxed text-ink-subtle">
            A place to ask the questions school, search engines and group chats don&apos;t answer well.
          </p>
        </div>

        {footerNav.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="font-sans text-sm font-semibold tracking-normal text-ink">{group.title}</h2>
            <ul className="mt-4 space-y-3">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[0.9375rem] text-ink-muted transition-colors hover:text-violet-700"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>

      <Container className="flex flex-col gap-2 border-t border-line py-6 text-sm text-ink-subtle sm:flex-row sm:justify-between">
        <p>© 2026 {siteConfig.name}. Built for curious people.</p>
        <p>Preview build: content shown is sample data.</p>
      </Container>
    </footer>
  );
}
