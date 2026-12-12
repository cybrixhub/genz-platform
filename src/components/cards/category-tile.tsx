import Link from "next/link";
import type { Category } from "@/types";
import { CategoryIcon } from "./category-icon";
import { toneSolid } from "@/lib/tones";
import { cn } from "@/lib/utils";

/** Chunky category block with a preview of its subtopics. */
export function CategoryTile({
  category,
  previewCount = 4,
  className,
}: {
  category: Category;
  previewCount?: number;
  className?: string;
}) {
  const preview = category.subtopics.slice(0, previewCount);
  const remaining = category.subtopics.length - preview.length;

  return (
    <Link
      href={`/topics#${category.slug}`}
      className={cn(
        "chunky press group flex h-full flex-col rounded-[1.75rem] p-6",
        toneSolid[category.tone],
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl border-[2.5px] border-ink bg-paper text-ink">
          <CategoryIcon name={category.icon} className="size-6" />
        </span>
        <span className="font-display text-4xl font-black leading-none opacity-40">{category.letter}</span>
      </div>

      <h3 className="mt-6 text-xl font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-2xl">{category.name}</h3>
      <p className="mt-2 text-[0.9375rem] font-medium leading-snug opacity-85">{category.description}</p>

      <ul className="mt-auto flex flex-wrap gap-1.5 pt-6" aria-label={`${category.name} subtopics`}>
        {preview.map((topic) => (
          <li key={topic} className="rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 text-xs font-bold text-ink">
            {topic}
          </li>
        ))}
        {remaining > 0 ? (
          <li className="rounded-full border-2 border-ink bg-ink px-2.5 py-0.5 text-xs font-bold text-paper">
            +{remaining} more
          </li>
        ) : null}
      </ul>
    </Link>
  );
}
