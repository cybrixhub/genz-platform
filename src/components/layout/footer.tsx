import Link from "next/link";
import { LogoMark, Wordmark } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";
import { footerNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="mt-10 border-t-[3px] border-ink bg-ink text-paper">
      <Container className="py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <div className="flex items-center gap-3">
              <LogoMark className="size-14" />
              <Wordmark tone="light" className="text-4xl sm:text-5xl" />
            </div>
            <p className="mt-6 max-w-sm font-display text-lg font-bold leading-snug">{siteConfig.tagline}</p>

            <h2 className="mt-8 font-sans text-sm font-bold text-paper/70">Follow us</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {siteConfig.social.map((item) => (
                <li key={item.label}>
                  {item.href ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex rounded-full border-2 border-paper px-3 py-1 text-sm font-bold hover:bg-paper hover:text-ink"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <span
                      title="Link coming soon"
                      className="inline-flex rounded-full border-2 border-paper/40 px-3 py-1 text-sm font-bold text-paper/60"
                    >
                      {item.label}
                      <span className="sr-only"> (coming soon)</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
            {footerNav.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h2 className="font-display text-sm font-extrabold text-amber">{group.title}</h2>
                <ul className="mt-4 space-y-3">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="font-semibold text-paper/85 hover:text-paper hover:underline">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <p className="mt-14 max-w-3xl rounded-2xl border-2 border-paper/25 p-4 text-sm leading-relaxed text-paper/70">
          Mentors on {siteConfig.name} share knowledge and perspectives, not official positions of the platform. For
          mental health, medical or legal concerns, please speak to a qualified professional. If you are in crisis,
          contact local emergency services.
        </p>
      </Container>

      <div className="border-t-2 border-paper/15">
        <Container className="flex flex-col gap-2 py-6 text-sm text-paper/60 sm:flex-row sm:justify-between">
          <p>© 2026 {siteConfig.name}. Ask freely, disagree respectfully.</p>
          <p>Preview build: people and numbers shown are sample data.</p>
        </Container>
      </div>
    </footer>
  );
}
