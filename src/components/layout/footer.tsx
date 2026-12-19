import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";
import { footerNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    // Bottom padding on phones keeps the last line clear of the tab bar.
    <footer className="border-t border-line bg-paper pb-20 lg:pb-0">
      <Container className="py-10 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <Logo />
            <p className="mt-3 text-ink-muted">{siteConfig.tagline}</p>
            <h2 className="mt-6 text-sm font-semibold">Follow us</h2>
            <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
              {siteConfig.social.map((item) => (
                <li key={item.label}>
                  {item.href ? (
                    <a href={item.href} target="_blank" rel="noreferrer" className="hover:text-ink hover:underline">
                      {item.label}
                    </a>
                  ) : (
                    <span title="Link coming soon">
                      {item.label}
                      <span className="sr-only"> (coming soon)</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
            {footerNav.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h2 className="text-sm font-semibold">{group.title}</h2>
                <ul className="mt-2">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="block py-1.5 text-ink-soft hover:text-ink hover:underline">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-10 space-y-3 border-t border-line pt-6 text-sm leading-relaxed text-ink-muted">
          <p className="max-w-3xl">
            Mentors share knowledge and perspectives, not official positions of {siteConfig.name}. For mental health,
            medical or legal concerns, please speak to a qualified professional. If you are in crisis, contact local
            emergency services.
          </p>
          <p>© 2026 {siteConfig.name}. Preview build: people and numbers shown are sample data.</p>
        </div>
      </Container>
    </footer>
  );
}
