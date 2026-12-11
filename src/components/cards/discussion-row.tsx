import Link from "next/link";
import { MessagesSquare, Pin } from "lucide-react";
import type { Discussion } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatRelative } from "@/lib/format";

export function DiscussionRow({ discussion, now }: { discussion: Discussion; now: Date }) {
  return (
    <article className="group relative py-6 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-2">
        <Badge>{discussion.topic}</Badge>
        {discussion.pinnedByMentor ? (
          <Badge tone="cyan">
            <Pin className="size-3" aria-hidden="true" />
            Mentor joined
          </Badge>
        ) : null}
      </div>
      <h3 className="mt-3 text-lg font-semibold leading-snug text-ink">
        <Link href="/questions" className="after:absolute after:inset-0 group-hover:text-violet-700 focus-visible:outline-none">
          {discussion.title}
        </Link>
      </h3>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-subtle">
        <span className="flex -space-x-2" aria-hidden="true">
          {discussion.participants.map((person) => (
            <Avatar key={person.handle} name={person.name} accent={person.accent} size="xs" className="ring-2 ring-white" />
          ))}
        </span>
        <span className="flex items-center gap-1.5">
          <MessagesSquare className="size-4" aria-hidden="true" />
          {discussion.replyCount} replies
        </span>
        <span>
          Active <time dateTime={discussion.lastActivityAt}>{formatRelative(discussion.lastActivityAt, now)}</time>
        </span>
      </div>
    </article>
  );
}
