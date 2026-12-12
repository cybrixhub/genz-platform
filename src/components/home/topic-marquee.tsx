import { Sparkle } from "lucide-react";
import type { Category } from "@/types";

/**
 * Scrolling band of real subtopics. Pure CSS animation (no JS), pauses on
 * hover, stops for reduced-motion users. Decorative: the categories section
 * lists the same topics accessibly.
 */
export function TopicMarquee({ categories }: { categories: Category[] }) {
  // Interleave categories so neighbouring items come from different areas.
  const longest = Math.max(...categories.map((c) => c.subtopics.length));
  const topics: string[] = [];
  for (let i = 0; i < longest; i++) {
    for (const category of categories) {
      const topic = category.subtopics[i];
      if (topic) topics.push(topic);
    }
  }

  const row = (
    <ul className="flex shrink-0 items-center">
      {topics.map((topic) => (
        <li key={topic} className="flex items-center">
          <span className="whitespace-nowrap px-5 font-display text-lg font-extrabold sm:text-xl">{topic}</span>
          <Sparkle className="size-5 shrink-0 fill-amber text-amber" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );

  return (
    <div aria-hidden="true" className="group overflow-hidden border-y-[3px] border-ink bg-ink py-4 text-paper">
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
        {row}
        {row}
      </div>
    </div>
  );
}
