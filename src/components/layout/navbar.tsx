import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { mainNav, authNav } from "@/config/navigation";
import { NavLink } from "./nav-link";
import { MobileNav } from "./mobile-nav";

/** App-style top bar. Server-rendered; NavLink and MobileNav are the only client parts. */
export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => (
              <li key={item.href}>
                <NavLink
                  href={item.href}
                  className="rounded-full px-4 py-2 text-[0.9375rem] font-medium hover:bg-cloud"
                  activeClassName="text-brand underline decoration-2 underline-offset-8"
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <NavLink
            href={authNav.login.href}
            className="rounded-full px-4 py-2 text-[0.9375rem] font-medium hover:bg-cloud"
          >
            {authNav.login.label}
          </NavLink>
          <ButtonLink href={authNav.ask.href}>{authNav.ask.label}</ButtonLink>
        </div>
        <MobileNav />
      </Container>
    </header>
  );
}
