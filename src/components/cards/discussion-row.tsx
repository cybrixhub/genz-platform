import Link from "next/link";
import { BadgeCheck, UsersRound } from "lucide-react";
import type { Category, Discussion } from "@/types";
import { formatRelative } from "@/lib/format";
import { toneSoft } from "@/lib/tones";
import { cn } from "@/lib/utils";

/** A discussion as a group-chat row. */
export function DiscussionRow({
  discussion,
  category,
  now,
}: {
  discussion: Discussion;
  category?: Category;
  now: Date;
}) {
  return (
    <article className="relative flex gap-3 px-4 py-4 transition-colors hover:bg-cloud sm:gap-4 sm:px-5">
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-11 shrink-0 items-center justify-center rounded-full",
          toneSoft[category?.tone ?? "paper"],
        )}
      >
        <UsersRound className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-semibold leading-snug">
            <Link href="/questions" className="after:absolute after:inset-0">
              {discussion.title}
            </Link>
          </h3>
          <time dateTime={discussion.lastActivityAt} className="shrink-0 text-xs text-ink-muted">
            {formatRelative(discussion.lastActivityAt, now)}
          </time>
        </div>
        <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
          {discussion.replies} replies
          {discussion.mentorJoined ? (
            <span className="inline-flex items-center gap-1 text-brand">
              <BadgeCheck className="size-4" aria-hidden="true" />
              Mentor joined
            </span>
          ) : null}
        </p>
      </div>
    </article>
  );
}
