import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "violet" | "cyan" | "amber" | "dark";

const tones: Record<Tone, string> = {
  neutral: "bg-white text-ink-muted ring-1 ring-line",
  violet: "bg-violet-50 text-violet-700",
  cyan: "bg-cyan-50 text-cyan-700",
  amber: "bg-amber-50 text-amber-700",
  dark: "bg-midnight text-white",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium leading-none",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
