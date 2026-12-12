import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const BUBBLE =
  "M14 3H32A10 10 0 0 1 42 13V23A10 10 0 0 1 32 33H19L10 41L11.5 33A10 10 0 0 1 4 23V13A10 10 0 0 1 14 3Z";

/** Chunky speech-bubble mark: amber bubble, ink outline, hard shadow, bold "?". Pure SVG. */
export function LogoMark({ className, fill = "var(--color-amber)" }: { className?: string; fill?: string }) {
  return (
    <svg viewBox="0 0 48 46" aria-hidden="true" className={cn("size-10", className)}>
      <path d={BUBBLE} transform="translate(3 3)" fill="var(--color-ink)" />
      <path d={BUBBLE} fill={fill} stroke="var(--color-ink)" strokeWidth="2.5" strokeLinejoin="round" />
      <text
        x="23"
        y="26.5"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fontWeight="900"
        fontSize="20"
        fill="var(--color-ink)"
      >
        ?
      </text>
    </svg>
  );
}

export function Wordmark({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span
      className={cn(
        "font-display font-extrabold lowercase leading-none tracking-[-0.06em]",
        tone === "dark" ? "text-ink" : "text-paper",
        className,
      )}
    >
      <span className={tone === "dark" ? "text-violet" : "text-amber"}>{siteConfig.wordmark.lead}</span>
      {siteConfig.wordmark.main}
    </span>
  );
}

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <Link href="/" aria-label={`${siteConfig.name} home`} className={cn("group inline-flex items-center gap-2", className)}>
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-12" />
      <Wordmark tone={tone} className="text-[1.45rem]" />
    </Link>
  );
}
