import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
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
    <section id={id} aria-labelledby={labelledBy} className={cn("py-16 sm:py-24", className)}>
      <Container>{children}</Container>
    </section>
  );
}

export function SectionHeading({
  id,
  title,
  description,
  action,
  sticker,
  className,
  tone = "dark",
}: {
  id: string;
  title: string;
  description?: string;
  action?: { label: string; href: string };
  sticker?: ReactNode;
  className?: string;
  tone?: "dark" | "light";
}) {
  return (
    <div className={cn("mb-10 flex flex-col gap-6 sm:mb-14 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-3xl">
        {sticker ? <div className="mb-5">{sticker}</div> : null}
        <h2
          id={id}
          className={cn(
            "text-[clamp(2rem,5vw,3.5rem)] font-black leading-[0.95] tracking-[-0.04em]",
            tone === "dark" ? "text-ink" : "text-paper",
          )}
        >
          {title}
        </h2>
        {description ? (
          <p className={cn("mt-5 max-w-xl text-lg leading-relaxed", tone === "dark" ? "text-ink-muted" : "text-paper/75")}>
            {description}
          </p>
        ) : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="chunky-sm press inline-flex shrink-0 items-center gap-1.5 self-start rounded-2xl bg-paper px-4 py-2.5 font-display text-sm font-bold text-ink md:self-auto"
        >
          {action.label}
          <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={2.75} />
        </Link>
      ) : null}
    </div>
  );
}
