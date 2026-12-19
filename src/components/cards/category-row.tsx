import Link from "next/link";
import type { Category } from "@/types";
import { CategoryIcon } from "./category-icon";
import { toneSoft } from "@/lib/tones";
import { cn } from "@/lib/utils";

/** A topic tile in the topic's own colour, with the bold outline. */
export function CategoryRow({ category }: { category: Category }) {
  return (
    <Link
      href={`/topics#${category.slug}`}
      className={cn("pop press flex h-full items-center gap-4 rounded-2xl p-4 sm:p-5", toneSoft[category.tone])}
    >
      <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-paper text-ink">
        <CategoryIcon name={category.icon} className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block font-display text-[0.95rem] font-extrabold leading-snug tracking-[-0.03em] text-ink">
          {category.name}
        </span>
        <span className="mt-1 block text-sm leading-snug text-ink-soft">{category.description}</span>
      </span>
    </Link>
  );
}
