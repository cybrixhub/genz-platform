import type { Accent } from "@/types";
import { cn, initials } from "@/lib/utils";

const accents: Record<Accent, string> = {
  violet: "bg-violet-100 text-violet-700",
  cyan: "bg-cyan-50 text-cyan-700",
  amber: "bg-amber-50 text-amber-700",
  midnight: "bg-midnight text-white",
};

const sizes = {
  xs: "size-7 text-[0.6875rem]",
  sm: "size-9 text-xs",
  md: "size-12 text-sm",
  lg: "size-16 text-lg",
} as const;

/**
 * Initials avatar. Keeps the page free of image payloads until real
 * profile photos come from Supabase Storage.
 */
export function Avatar({
  name,
  accent = "violet",
  size = "sm",
  className,
}: {
  name: string;
  accent?: Accent;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full font-display font-semibold",
        accents[accent],
        sizes[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
