import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "./container";
import { cn } from "@/lib/utils";

export function Section({
  className,
  children,
  labelledBy,
  id,
}: {
  className?: string;
  children: ReactNode;
  labelledBy?: string;
  id?: string;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("py-10 sm:py-16", className)}>
      <Container>{children}</Container>
    </section>
  );
}

export function SectionHeading({
  id,
  title,
  description,
  action,
}: {
  id: string;
  title: string;
  description?: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 sm:mb-7">
      <div className="min-w-0">
        <h2 id={id} className="text-2xl font-extrabold leading-tight sm:text-[2rem]">
          {title}
        </h2>
        {description ? <p className="mt-1.5 max-w-xl text-ink-muted">{description}</p> : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="-my-2 shrink-0 py-2 text-sm font-semibold text-brand underline-offset-4 hover:underline"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
