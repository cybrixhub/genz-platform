import type { CSSProperties, ReactNode } from "react";
import type { Tone } from "@/types";
import { toneSolid } from "@/lib/tones";
import { cn } from "@/lib/utils";

/** Small chunky label: topics, statuses, formats. */
export function Chip({
  tone = "paper",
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
        "inline-flex items-center gap-1 rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold leading-5",
        toneSolid[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Tilted sticker for moments of personality. Use sparingly. */
export function Sticker({
  tone = "amber",
  tilt = -4,
  className,
  children,
}: {
  tone?: Tone;
  tilt?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      style={{ "--tilt": `${tilt}deg`, rotate: `${tilt}deg` } as CSSProperties}
      className={cn(
        "chunky-sm inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-display text-xs font-bold sm:text-sm",
        toneSolid[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
