import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Container } from "./container";
import { cn } from "@/lib/utils";

/** Vertical rhythm wrapper for homepage and listing sections. */
export function Section({
  id,
  className,
  children,
  labelledBy,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
  labelledBy?: string;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("py-20 sm:py-28", className)}>
      <Container>{children}</Container>
    </section>
  );
}

/** Heading block: title, optional description, optional "see all" link. */
export function SectionHeading({
  id,
  title,
  description,
  action,
  className,
}: {
  id: string;
  title: string;
  description?: string;
  action?: { label: string; href: string };
  className?: string;
}) {
  return (
    <div className={cn("mb-10 flex flex-col gap-5 sm:mb-14 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="max-w-2xl">
        <h2 id={id} className="text-3xl font-semibold leading-[1.1] text-ink sm:text-[2.75rem]">
          {title}
        </h2>
        {description ? <p className="mt-4 text-lg leading-relaxed text-ink-muted">{description}</p> : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="group inline-flex shrink-0 items-center gap-1.5 text-[0.9375rem] font-semibold text-violet-700 hover:text-violet"
        >
          {action.label}
          <ArrowUpRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </Link>
      ) : null}
    </div>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="mb-4 text-sm font-semibold text-violet-700">{children}</p>;
}
