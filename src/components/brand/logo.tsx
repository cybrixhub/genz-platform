import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/**
 * Brand mark: a speech bubble (asking, violet) holding a cyan spark
 * (the answer). Pure SVG, no image request.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8", className)}>
      <path
        d="M16 3C8.82 3 3 8.37 3 15c0 3.2 1.36 6.1 3.57 8.25L5.4 28.4a.75.75 0 0 0 1.02.86l5.47-2.32c1.29.37 2.67.56 4.11.56 7.18 0 13-5.37 13-12S23.18 3 16 3Z"
        fill="var(--color-violet)"
      />
      <path
        d="M16 9.5l1.55 3.95L21.5 15l-3.95 1.55L16 20.5l-1.55-3.95L10.5 15l3.95-1.55L16 9.5Z"
        fill="var(--color-cyan)"
      />
      <path
        d="M16 12.4l.62 1.98 1.98.62-1.98.62L16 17.6l-.62-1.98L13.4 15l1.98-.62L16 12.4Z"
        fill="#fff"
      />
    </svg>
  );
}

export function Logo({
  className,
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2.5 rounded-lg", className)}
      aria-label={`${siteConfig.name} home`}
    >
      <LogoMark />
      <span
        className={cn(
          "font-display text-[1.375rem] font-bold leading-none tracking-[-0.04em]",
          tone === "dark" ? "text-ink" : "text-white",
        )}
      >
        {siteConfig.name}
      </span>
    </Link>
  );
}
