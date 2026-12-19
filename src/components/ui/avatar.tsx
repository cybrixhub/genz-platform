import Image from "next/image";
import { UserRound } from "lucide-react";
import type { Tone } from "@/types";
import { toneSoft } from "@/lib/tones";
import { cn, initials } from "@/lib/utils";

const sizes = {
  xs: "size-8 text-[0.6875rem]",
  sm: "size-11 text-sm",
  md: "size-14 text-base",
  lg: "size-20 text-xl",
} as const;

/**
 * Contact-style avatar: the profile picture when there is one, otherwise initials,
 * and a neutral silhouette when the name is null (anonymous).
 */
export function Avatar({
  name,
  tone = "violet",
  size = "sm",
  className,
  src,
}: {
  name: string | null;
  /** https link to a profile picture. */
  src?: string | null;
  tone?: Tone;
  size?: keyof typeof sizes;
  className?: string;
}) {
  if (src && name) {
    return (
      <span aria-hidden="true" className={cn("relative inline-flex shrink-0 overflow-hidden rounded-full bg-line", sizes[size], className)}>
        <Image src={src} alt="" fill unoptimized sizes="80px" className="object-cover" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold",
        name ? toneSoft[tone] : "bg-line text-ink-muted",
        sizes[size],
        className,
      )}
    >
      {name ? initials(name.replace(/^(Dr\.|Prof\.)\s+/, "")) : <UserRound className="size-1/2" />}
    </span>
  );
}
