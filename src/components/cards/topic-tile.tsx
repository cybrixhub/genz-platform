import Link from "next/link";
import type { Topic } from "@/types";
import { TopicIcon } from "@/components/topics/topic-icon";
import { formatCount } from "@/lib/format";

export function TopicTile({ topic, showDescription = false }: { topic: Topic; showDescription?: boolean }) {
  return (
    <Link
      href={`/topics#${topic.slug}`}
      className="group flex h-full flex-col rounded-2xl bg-white p-5 ring-1 ring-line transition-[box-shadow,background-color] duration-300 hover:shadow-[var(--shadow-soft)] hover:ring-violet/30"
    >
      <span className="inline-flex size-11 items-center justify-center rounded-xl bg-cloud text-ink transition-colors group-hover:bg-violet group-hover:text-white">
        <TopicIcon name={topic.icon} className="size-5" />
      </span>
      <span className="mt-5 font-display text-lg font-semibold text-ink">{topic.name}</span>
      {showDescription ? (
        <span className="mt-1.5 text-sm leading-relaxed text-ink-muted">{topic.description}</span>
      ) : null}
      <span className="mt-auto pt-3 text-sm text-ink-subtle">{formatCount(topic.questionCount)} questions</span>
    </Link>
  );
}
