import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import type { Mentor } from "@/types";
import { Avatar } from "@/components/ui/avatar";

/** A mentor as a contact card; the whole card opens their profile. */
export function MentorCard({ mentor, compact = false }: { mentor: Mentor; compact?: boolean }) {
  return (
    <article className="card relative flex h-full flex-col rounded-2xl bg-paper p-5">
      <div className="flex items-center gap-3.5">
        <Avatar name={mentor.name} tone={mentor.tone} size="md" src={mentor.avatarUrl} />
        <div className="min-w-0">
          <h3 className="flex items-center gap-1 font-semibold leading-tight sm:text-lg">
            <Link href={`/mentors/${mentor.slug}`} className="after:absolute after:inset-0 after:rounded-2xl">
              {mentor.name}
            </Link>
            {mentor.verified ? <BadgeCheck className="size-[1.125rem] shrink-0 text-brand" aria-label="Verified" /> : null}
          </h3>
          <p className="mt-0.5 text-sm text-ink-muted">{mentor.title}</p>
        </div>
      </div>
      {mentor.intro ? <p className="mt-4 leading-relaxed text-ink-soft">{mentor.intro}</p> : null}
      <div className="mt-auto space-y-1 pt-4 text-sm text-ink-muted">
        {!compact && mentor.qualifications ? <p>{mentor.qualifications}</p> : null}
        {mentor.expertise.length ? <p>Answers on {mentor.expertise.join(", ")}</p> : null}
        <p className="font-medium text-ink">
          {mentor.publishedVideos} video {mentor.publishedVideos === 1 ? "answer" : "answers"}
        </p>
      </div>
    </article>
  );
}
