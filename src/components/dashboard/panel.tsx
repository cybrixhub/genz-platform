import type { ReactNode } from "react";
import type { Stat } from "@/types";
import { toneSolid } from "@/lib/tones";
import { cn } from "@/lib/utils";

/** Greeting row at the top of a dashboard. */
export function PageIntro({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div id="overview" className="scroll-mt-40 lg:scroll-mt-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-display text-sm font-bold text-ink-muted">{eyebrow}</p>
          <h1 className="mt-1 text-[clamp(1.9rem,5vw,3rem)] font-black leading-[0.98] tracking-[-0.045em]">{title}</h1>
          {description ? <p className="mt-3 max-w-xl text-ink-soft">{description}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </div>
  );
}

export function StatGrid({ stats, columns = "lg:grid-cols-4" }: { stats: Stat[]; columns?: string }) {
  return (
    <ul className={cn("mt-7 grid grid-cols-2 gap-3 sm:gap-4", columns)}>
      {stats.map((stat) => (
        <li key={stat.label} className={cn("chunky flex flex-col rounded-[1.35rem] p-4 sm:p-5", toneSolid[stat.tone])}>
          <span className="font-display text-[clamp(1.75rem,6vw,2.5rem)] font-black leading-none tracking-[-0.05em]">
            {stat.value}
          </span>
          <span className="mt-2 text-sm font-bold leading-tight">{stat.label}</span>
          {stat.hint ? <span className="mt-0.5 text-xs font-semibold opacity-75">{stat.hint}</span> : null}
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
      className={cn("chunky min-w-0 scroll-mt-40 rounded-[1.75rem] bg-paper lg:scroll-mt-8", className)}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-[2.5px] border-ink px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 id={headingId} className="text-xl font-black tracking-[-0.035em] sm:text-2xl">
            {title}
          </h2>
          {description ? <p className="mt-1 text-sm text-ink-muted">{description}</p> : null}
        </div>
        {action}
      </div>
      <div className={flush ? undefined : "p-5 sm:p-6"}>{children}</div>
    </section>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl border-2 border-dashed border-ink/40 p-6 text-center text-sm font-semibold text-ink-muted">
      {children}
    </p>
  );
}
