import type { ReactNode } from "react";
import type { Tone } from "@/types";
import { toneSoft } from "@/lib/tones";
import { cn } from "@/lib/utils";

/** Small label for statuses and topics. */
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
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium leading-5",
        toneSoft[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
