import Link from "next/link";
import { BadgeCheck, MessagesSquare } from "lucide-react";
import type { Category, Discussion } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { formatRelative } from "@/lib/format";

export function DiscussionCard({
  discussion,
  category,
  now,
}: {
  discussion: Discussion;
  category?: Category;
  now: Date;
}) {
  return (
    <article className="chunky press group relative rounded-[1.5rem] bg-paper p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        {category ? <Chip tone={category.tone}>{category.shortName}</Chip> : null}
        {discussion.mentorJoined ? (
          <Chip>
            <BadgeCheck className="size-3.5 text-violet" strokeWidth={2.75} aria-hidden="true" />
            Mentor joined
          </Chip>
        ) : null}
      </div>
      <h3 className="mt-4 text-lg font-extrabold leading-snug tracking-[-0.02em]">
        <Link href="/questions" className="after:absolute after:inset-0 focus-visible:outline-none">
          {discussion.title}
        </Link>
      </h3>
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold text-ink-soft">
        <span className="flex -space-x-2" aria-hidden="true">
          {discussion.participants.map((person) => (
            <Avatar key={person.name} name={person.name} tone={person.tone} size="xs" />
          ))}
        </span>
        <span className="flex items-center gap-1.5">
          <MessagesSquare className="size-4" strokeWidth={2.5} aria-hidden="true" />
          {discussion.replies} replies
        </span>
        <span className="text-ink-muted">
          Active <time dateTime={discussion.lastActivityAt}>{formatRelative(discussion.lastActivityAt, now)}</time>
        </span>
      </div>
    </article>
  );
}
