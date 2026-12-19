import type { ReactNode } from "react";
import type { Stat } from "@/types";
import { cn } from "@/lib/utils";

/** Greeting row at the top of a dashboard. */
export function PageIntro({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div id="overview" className="scroll-mt-40 lg:scroll-mt-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {eyebrow ? <p className="mb-1 text-sm text-ink-muted">{eyebrow}</p> : null}
          <h1 className="text-2xl font-bold leading-tight sm:text-[2rem]">{title}</h1>
          {description ? <p className="mt-2 max-w-2xl text-ink-soft">{description}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </div>
  );
}

export function StatGrid({ stats, columns = "lg:grid-cols-4" }: { stats: Stat[]; columns?: string }) {
  return (
    <ul className={cn("mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line", columns)}>
      {stats.map((stat) => (
        <li key={stat.label} className="bg-paper p-4 sm:p-5">
          <span className="block text-[1.75rem] font-bold leading-none">{stat.value}</span>
          <span className="mt-2 block text-sm font-medium leading-tight">{stat.label}</span>
          {stat.hint ? <span className="mt-1 block text-xs text-ink-muted">{stat.hint}</span> : null}
        </li>
      ))}
    </ul>
  );
}

/** A titled dashboard section; its id is the target of the section nav. */
export function Panel({
  id,
  title,
  description,
  action,
  children,
  className,
  flush = false,
}: {
  id?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Drop the body padding (for edge-to-edge row lists). */
  flush?: boolean;
}) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn("card min-w-0 scroll-mt-40 rounded-2xl bg-paper lg:scroll-mt-8", className)}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0">
          <h2 id={headingId} className="text-lg font-bold">
            {title}
          </h2>
          {description ? <p className="mt-1 text-sm text-ink-muted">{description}</p> : null}
        </div>
        {action}
      </div>
      <div className={flush ? undefined : "p-5"}>{children}</div>
    </section>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-line-strong p-6 text-center text-sm font-semibold text-ink-muted">
      {children}
    </p>
  );
}
