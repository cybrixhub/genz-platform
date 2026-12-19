"use client";

import { useEffect, useId, useLayoutEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Menu, X } from "lucide-react";
import { mainNav, authNav } from "@/config/navigation";
import { NavLink } from "./nav-link";
import { buttonStyles } from "@/components/ui/button";

const menu = [...mainNav, { label: "Contact", href: "/contact" }];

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
        className="-mr-2 inline-flex size-11 items-center justify-center rounded-full hover:bg-cloud"
      >
        {open ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
      </button>

      <AnimatePresence>
        {open ? (
          <m.div
            id={panelId}
            key="mobile-panel"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-8rem)] overflow-y-auto border-b border-line bg-paper px-5 pb-5 pt-2 sm:px-8"
          >
            <nav aria-label="Mobile">
              <ul className="divide-y divide-line">
                {menu.map((item) => (
                  <li key={item.href}>
                    <NavLink
                      href={item.href}
                      onNavigate={close}
                      className="block py-3.5 text-lg font-medium"
                      activeClassName="text-brand"
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <NavLink href={authNav.login.href} onNavigate={close} className={buttonStyles({ variant: "paper" })}>
                {authNav.login.label}
              </NavLink>
              <NavLink href={authNav.register.href} onNavigate={close} className={buttonStyles()}>
                {authNav.register.label}
              </NavLink>
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
