import type { Tone } from "@/types";
import { toneSolid } from "@/lib/tones";
import { cn, initials } from "@/lib/utils";

const sizes = {
  xs: "size-8 text-[0.625rem] border-2",
  sm: "size-10 text-xs border-2",
  md: "size-14 text-base border-[2.5px]",
  lg: "size-20 text-xl border-[3px]",
} as const;

/** Initials avatar. Real photos come from storage in the database phase. */
export function Avatar({
  name,
  tone = "violet",
  size = "sm",
  className,
}: {
  name: string;
  tone?: Tone;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full border-ink font-display font-extrabold",
        toneSolid[tone],
        sizes[size],
        className,
      )}
    >
      {initials(name.replace(/^(Dr\.|Prof\.)\s+/, ""))}
    </span>
  );
}
