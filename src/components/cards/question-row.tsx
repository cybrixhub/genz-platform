import Link from "next/link";
import type { Category, Question } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { QuestionTicks } from "./question-ticks";
import { formatCount, formatRelative } from "@/lib/format";

/** A question as a chat-list row: who, when, what they asked, where it is. */
export function QuestionRow({
  question,
  category,
  now,
  showExcerpt = false,
}: {
  question: Question;
  category?: Category;
  now: Date;
  showExcerpt?: boolean;
}) {
  return (
    <article className="relative flex gap-3 px-4 py-4 transition-colors hover:bg-cloud sm:gap-4 sm:px-5">
      <Avatar name={question.askedBy} tone={category?.tone} />
      <div className="min-w-0 flex-1">
        <p className="flex items-baseline justify-between gap-3 text-sm text-ink-muted">
          <span className="truncate">
            {question.askedBy ?? "Anonymous"} in {category?.shortName ?? question.subtopic}
          </span>
          <time dateTime={question.askedAt} className="shrink-0 text-xs">
            {formatRelative(question.askedAt, now)}
          </time>
        </p>
        <h3 className="mt-0.5 font-semibold leading-snug">
          <Link href={`/questions/${question.slug}`} className="after:absolute after:inset-0">
            {question.title}
          </Link>
        </h3>
        {showExcerpt ? <p className="mt-1 line-clamp-2 text-[0.9375rem] text-ink-soft">{question.excerpt}</p> : null}
        <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <QuestionTicks status={question.status} />
          {question.views ? <span className="text-ink-muted">{formatCount(question.views)} views</span> : null}
          {showExcerpt && question.mentorName ? <span className="text-ink-muted">{question.mentorName}</span> : null}
        </p>
      </div>
    </article>
  );
}
