import Link from "next/link";
import { ArrowBigUp, MessageSquare, Play } from "lucide-react";
import type { Question } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatCount, formatRelative } from "@/lib/format";

/** A question in a list. Upvotes on the left, content on the right. */
export function QuestionRow({ question, now }: { question: Question; now: Date }) {
  return (
    <article className="group relative flex gap-4 px-5 py-6 transition-colors hover:bg-cloud/60 sm:gap-6 sm:px-8">
      <div className="flex w-12 shrink-0 flex-col items-center rounded-2xl bg-violet-50 py-2.5 text-violet-700 sm:w-14">
        <ArrowBigUp className="size-5" aria-hidden="true" />
        <span className="font-display text-sm font-semibold">{formatCount(question.upvotes)}</span>
        <span className="sr-only">upvotes</span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="violet">{question.topic}</Badge>
          {question.hasVideoAnswer ? (
            <Badge tone="cyan">
              <Play className="size-3 fill-current" aria-hidden="true" />
              Video answer
            </Badge>
          ) : null}
        </div>

        <h3 className="mt-3 text-lg font-semibold leading-snug text-ink sm:text-xl">
          <Link
            href="/questions"
            className="after:absolute after:inset-0 group-hover:text-violet-700 focus-visible:outline-none"
          >
            {question.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 max-w-2xl text-[0.9375rem] leading-relaxed text-ink-muted">
          {question.excerpt}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-subtle">
          <span className="flex items-center gap-2">
            <Avatar name={question.author.name} accent={question.author.accent} size="xs" />
            {question.author.name}
          </span>
          <span className="flex items-center gap-1.5">
            <MessageSquare className="size-4" aria-hidden="true" />
            {question.answerCount} answers
          </span>
          <time dateTime={question.askedAt}>{formatRelative(question.askedAt, now)}</time>
        </div>
      </div>
    </article>
  );
}
