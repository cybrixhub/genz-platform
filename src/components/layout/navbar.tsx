import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { mainNav, authNav } from "@/config/navigation";
import { NavLink } from "./nav-link";
import { MobileNav } from "./mobile-nav";

/** Floating chunky navbar. Server-rendered; NavLink and MobileNav are the only client parts. */
export function Navbar() {
  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="chunky relative mx-auto flex h-[4.25rem] max-w-7xl items-center justify-between gap-4 rounded-[1.4rem] bg-paper pl-4 pr-2.5 sm:pl-5">
        <Logo />

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => (
              <li key={item.href}>
                <NavLink
                  href={item.href}
                  className="rounded-xl border-2 border-transparent px-3.5 py-2 font-display text-sm font-bold text-ink transition-colors hover:border-ink hover:bg-cloud"
                  activeClassName="border-ink bg-amber hover:bg-amber"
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
            className="rounded-xl px-3.5 py-2 font-display text-sm font-bold text-ink hover:bg-cloud"
          >
            {authNav.login.label}
          </Link>
          <ButtonLink href={authNav.ask.href} size="sm" className="h-11">
            {authNav.ask.label}
          </ButtonLink>
        </div>

        <MobileNav />
      </div>
    </header>
  );
}
