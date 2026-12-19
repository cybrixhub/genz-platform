import { House, MessageCircle, Plus, Shapes, UsersRound } from "lucide-react";
import { NavLink } from "./nav-link";

const tabs = [
  { label: "Home", href: "/", icon: House },
  { label: "Questions", href: "/questions", icon: MessageCircle },
  { label: "Ask", href: "/questions/ask", icon: Plus },
  { label: "Topics", href: "/topics", icon: Shapes },
  { label: "Mentors", href: "/mentors", icon: UsersRound },
];

/** Bottom tabs on phones and tablets, where a chat app keeps them. */
export function TabBar() {
  return (
    <nav
      aria-label="Tabs"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto grid h-16 max-w-lg grid-cols-5">
        {tabs.map(({ label, href, icon: Icon }) => (
          <li key={href}>
            <NavLink
              href={href}
              exact
              className="group flex h-full flex-col items-center justify-center gap-0.5 text-xs font-medium"
            >
              <span
                className={
                  label === "Ask"
                    ? "inline-flex h-8 w-14 items-center justify-center rounded-full bg-brand text-paper"
                    : "inline-flex h-8 w-14 items-center justify-center rounded-full group-aria-[current=page]:bg-brand-soft group-aria-[current=page]:text-brand-deep"
                }
              >
                <Icon className="size-[1.35rem]" aria-hidden="true" />
              </span>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
