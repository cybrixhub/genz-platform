import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { mainNav, authNav } from "@/config/navigation";
import { NavLink } from "./nav-link";
import { MobileNav } from "./mobile-nav";

/** Server-rendered navbar; only NavLink (active state) and MobileNav hydrate. */
export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-cloud/85 backdrop-blur-md supports-[backdrop-filter]:bg-cloud/70">
      <Container className="flex h-[4.5rem] items-center justify-between gap-6">
        <Logo />

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => (
              <li key={item.href}>
                <NavLink
                  href={item.href}
                  className="rounded-full px-4 py-2 text-[0.9375rem] font-medium text-ink-muted transition-colors hover:bg-ink/5 hover:text-ink"
                  activeClassName="text-ink bg-ink/5"
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href={authNav.login.href}
            className="rounded-full px-4 py-2 text-[0.9375rem] font-semibold text-ink transition-colors hover:bg-ink/5"
          >
            {authNav.login.label}
          </Link>
          <ButtonLink href={authNav.ask.href}>{authNav.ask.label}</ButtonLink>
        </div>

        <MobileNav />
      </Container>
    </header>
  );
}
