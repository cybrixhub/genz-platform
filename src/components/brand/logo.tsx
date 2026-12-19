import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const BUBBLE =
  "M14 3H32A10 10 0 0 1 42 13V23A10 10 0 0 1 32 33H19L10 41L11.5 33A10 10 0 0 1 4 23V13A10 10 0 0 1 14 3Z";
const QUESTION =
  "M19.2 14.6c.5-2.4 2.4-3.9 5-3.9 3 0 5.1 1.8 5.1 4.4 0 2.1-1.2 3.2-2.7 4.1-1.1.7-1.5 1.1-1.5 2.1v.7h-3.4v-1c0-2 .9-3 2.4-3.9 1-.6 1.6-1 1.6-1.9 0-.9-.7-1.5-1.6-1.5-1 0-1.6.6-1.8 1.6zM21.6 24.6h3.8v3.6h-3.8z";

/** Amber speech bubble with an ink outline, hard shadow and "?". Same shape as app/icon.svg. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 46" aria-hidden="true" className={cn("size-10", className)}>
      <path d={BUBBLE} transform="translate(3 3)" fill="var(--color-ink)" />
      <path d={BUBBLE} fill="var(--color-amber)" stroke="var(--color-ink)" strokeWidth="2.5" strokeLinejoin="round" />
      <path d={QUESTION} fill="var(--color-ink)" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label={`${siteConfig.name} home`} className={cn("group inline-flex items-center gap-2", className)}>
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-12" />
      <span aria-hidden="true" className="font-display text-[1.35rem] font-extrabold lowercase leading-none tracking-[-0.06em]">
        <span className="text-brand">{siteConfig.wordmark.lead}</span>
        {siteConfig.wordmark.main}
      </span>
    </Link>
  );
}
