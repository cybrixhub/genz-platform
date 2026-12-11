"use client";

import { useEffect, useId, useLayoutEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Menu, X } from "lucide-react";
import { mainNav, authNav } from "@/config/navigation";
import { NavLink } from "./nav-link";
import { buttonStyles } from "@/components/ui/button";

/** Mobile menu: disclosure button + slide-down panel. Hidden from lg up. */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const close = () => setOpen(false);

  // Close when the route is hidden by Activity (Cache Components keeps routes mounted).
  useLayoutEffect(() => () => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex size-11 items-center justify-center rounded-full text-ink ring-1 ring-line-strong transition-colors hover:bg-white"
      >
        {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
      </button>

      <AnimatePresence>
        {open ? (
          <m.div
            id={panelId}
            key="mobile-panel"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute inset-x-0 top-full z-40 h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-line bg-cloud px-5 pb-10 pt-6"
          >
            <nav aria-label="Mobile">
              <ul className="flex flex-col">
                {mainNav.map((item) => (
                  <li key={item.href} className="border-b border-line">
                    <NavLink
                      href={item.href}
                      onNavigate={close}
                      className="block py-4 font-display text-2xl font-semibold text-ink"
                      activeClassName="text-violet-700"
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-8 grid gap-3">
              <NavLink
                href={authNav.ask.href}
                onNavigate={close}
                className={buttonStyles({ size: "lg", className: "w-full" })}
              >
                {authNav.ask.label}
              </NavLink>
              <NavLink
                href={authNav.login.href}
                onNavigate={close}
                className={buttonStyles({ variant: "secondary", size: "lg", className: "w-full" })}
              >
                {authNav.login.label}
              </NavLink>
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
