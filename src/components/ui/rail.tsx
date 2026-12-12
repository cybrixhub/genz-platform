import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Phones: a horizontal, swipeable row with scroll snapping; the next card
 * peeks in so it's obvious there is more. From `sm` up: a normal grid.
 * Pure CSS, no JavaScript.
 */
export function Rail<T>({
  items,
  render,
  getKey,
  label,
  grid = "sm:grid-cols-2 lg:grid-cols-3",
  itemClassName,
  className,
}: {
  items: T[];
  render: (item: T, index: number) => ReactNode;
  getKey: (item: T) => string;
  label?: string;
  /** Grid columns from `sm` up, e.g. "sm:grid-cols-2 lg:grid-cols-4". */
  grid?: string;
  itemClassName?: string;
  className?: string;
}) {
  return (
    <ul
      aria-label={label}
      className={cn(
        // Phone rail: bleed to the screen edges, keep room for the chunky shadows.
        "-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-5 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        // Larger screens: a grid.
        "sm:mx-0 sm:grid sm:snap-none sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 sm:pt-0",
        grid,
        className,
      )}
    >
      {items.map((item, index) => (
        <li key={getKey(item)} className={cn("w-[84%] max-w-[22rem] shrink-0 snap-start sm:w-auto sm:max-w-none", itemClassName)}>
          {render(item, index)}
        </li>
      ))}
    </ul>
  );
}
