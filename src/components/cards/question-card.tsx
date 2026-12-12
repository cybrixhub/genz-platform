import Link from "next/link";
import { Eye, EyeOff, MessagesSquare } from "lucide-react";
import type { Category, Question } from "@/types";
import { Chip } from "@/components/ui/chip";
import { questionStatus } from "@/lib/status";
import { formatCount, formatRelative } from "@/lib/format";

export function QuestionCard({
  question,
  category,
  now,
}: {
  question: Question;
  category?: Category;
  now: Date;
}) {
  const status = questionStatus[question.status];

  return (
    <article className="chunky press group relative flex h-full flex-col rounded-[1.5rem] bg-paper p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <Chip tone={status.tone}>{status.label}</Chip>
        {category ? <Chip tone={category.tone}>{category.shortName}</Chip> : null}
      </div>

      <p className="mt-4 text-sm font-bold text-ink-muted">{question.subtopic}</p>
      <h3 className="mt-1 text-lg font-extrabold leading-snug tracking-[-0.02em] sm:text-xl">
        <Link href="/questions" className="after:absolute after:inset-0 focus-visible:outline-none">
          {question.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-2 text-[0.9375rem] leading-relaxed text-ink-muted">{question.excerpt}</p>

      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-5 text-sm font-semibold text-ink-soft">
        <span className="flex items-center gap-1.5">
          {question.askedBy ? null : <EyeOff className="size-4" strokeWidth={2.5} aria-hidden="true" />}
          {question.askedBy ?? "Anonymous"}
        </span>
        <span className="flex items-center gap-1.5">
          <MessagesSquare className="size-4" strokeWidth={2.5} aria-hidden="true" />
          {formatCount(question.discussionCount)}
          <span className="sr-only">comments</span>
        </span>
        <span className="flex items-center gap-1.5">
          <Eye className="size-4" strokeWidth={2.5} aria-hidden="true" />
          {formatCount(question.views)}
          <span className="sr-only">views</span>
        </span>
        <time dateTime={question.askedAt} className="ml-auto text-ink-muted">
          {formatRelative(question.askedAt, now)}
        </time>
      </div>
      {question.mentorName ? (
        <p className="mt-3 border-t-2 border-dashed border-ink/20 pt-3 text-sm text-ink-muted">
          Mentor: <span className="font-bold text-ink">{question.mentorName}</span>
        </p>
      ) : null}
    </article>
  );
}
