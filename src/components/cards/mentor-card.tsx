import Link from "next/link";
import { BadgeCheck, Star } from "lucide-react";
import type { Mentor } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatCount } from "@/lib/format";

export function MentorCard({ mentor }: { mentor: Mentor }) {
  return (
    <article className="group relative flex h-full flex-col rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-soft)] ring-1 ring-line transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] hover:ring-violet/30">
      <div className="flex items-start gap-4">
        <Avatar name={mentor.name} accent={mentor.accent} size="lg" />
        <div className="min-w-0">
          <h3 className="flex items-center gap-1.5 text-lg font-semibold leading-tight text-ink">
            {/* Stretched link: whole card is clickable, one tab stop. */}
            <Link href="/mentors" className="after:absolute after:inset-0 after:rounded-[var(--radius-card)] focus-visible:outline-none">
              {mentor.name}
            </Link>
            {mentor.verified ? (
              <BadgeCheck className="size-[1.125rem] shrink-0 text-cyan-700" aria-label="Verified mentor" />
            ) : null}
          </h3>
          <p className="mt-1 text-sm text-ink-muted">
            {mentor.headline}, {mentor.organization}
          </p>
        </div>
      </div>

      <p className="mt-5 flex-1 text-[0.9375rem] leading-relaxed text-ink-muted">{mentor.bio}</p>

      <ul className="mt-5 flex flex-wrap gap-2" aria-label="Topics">
        {mentor.topics.map((topic) => (
          <li key={topic}>
            <Badge>{topic}</Badge>
          </li>
        ))}
      </ul>

      <dl className="mt-6 grid grid-cols-3 gap-2 border-t border-line pt-5 text-sm">
        <div>
          <dt className="text-ink-subtle">Rating</dt>
          <dd className="mt-1 flex items-center gap-1 font-semibold text-ink">
            <Star className="size-3.5 fill-amber text-amber" aria-hidden="true" />
            {mentor.rating.toFixed(1)}
          </dd>
        </div>
        <div>
          <dt className="text-ink-subtle">Answers</dt>
          <dd className="mt-1 font-semibold text-ink">{formatCount(mentor.answerCount)}</dd>
        </div>
        <div>
          <dt className="text-ink-subtle">Replies in</dt>
          <dd className="mt-1 font-semibold text-ink">~{mentor.responseHours}h</dd>
        </div>
      </dl>
    </article>
  );
}
