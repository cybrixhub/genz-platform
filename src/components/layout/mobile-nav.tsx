"use client";

import { useEffect, useId, useLayoutEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Menu, X } from "lucide-react";
import { mainNav, authNav } from "@/config/navigation";
import { NavLink } from "./nav-link";
import { buttonStyles } from "@/components/ui/button";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const close = () => setOpen(false);

  // Close when Cache Components hides this route with Activity.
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
        className="chunky-sm inline-flex size-11 items-center justify-center rounded-xl bg-amber text-ink"
      >
        {open ? <X className="size-5" strokeWidth={3} aria-hidden="true" /> : <Menu className="size-5" strokeWidth={3} aria-hidden="true" />}
      </button>

      <AnimatePresence>
        {open ? (
          <m.div
            id={panelId}
            key="mobile-panel"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="chunky absolute inset-x-0 top-[calc(100%+0.75rem)] z-40 max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-[1.4rem] bg-paper p-5"
          >
            <nav aria-label="Mobile">
              <ul className="grid gap-2">
                {mainNav.map((item) => (
                  <li key={item.href}>
                    <NavLink
                      href={item.href}
                      onNavigate={close}
                      className="block rounded-2xl border-2 border-ink bg-cloud px-4 py-3 font-display text-xl font-extrabold text-ink"
                      activeClassName="bg-amber"
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-5 grid gap-3">
              <NavLink href={authNav.ask.href} onNavigate={close} className={buttonStyles({ size: "lg", className: "w-full" })}>
                {authNav.ask.label}
              </NavLink>
              <NavLink
                href={authNav.login.href}
                onNavigate={close}
                className={buttonStyles({ variant: "paper", size: "lg", className: "w-full" })}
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
