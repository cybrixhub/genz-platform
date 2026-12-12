import Link from "next/link";
import { BadgeCheck, Play } from "lucide-react";
import type { Mentor } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { toneSoft } from "@/lib/tones";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function MentorCard({ mentor }: { mentor: Mentor }) {
  return (
    <article className="chunky flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-paper">
      <div className={cn("relative h-20 border-b-[2.5px] border-ink", toneSoft[mentor.tone])}>
        <Avatar name={mentor.name} tone={mentor.tone} size="lg" className="absolute -bottom-10 left-6" />
        {mentor.verified ? (
          <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 text-xs font-bold">
            <BadgeCheck className="size-3.5 text-violet" strokeWidth={2.75} aria-hidden="true" />
            Verified
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-6 pb-6 pt-14">
        <h3 className="text-xl font-extrabold leading-tight tracking-[-0.03em]">{mentor.name}</h3>
        <p className="mt-1 text-sm font-semibold text-ink-muted">{mentor.title}</p>
        <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink-soft">{mentor.intro}</p>

        <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Areas of expertise">
          {mentor.expertise.map((item) => (
            <li key={item} className="rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold">
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
          <p className="flex items-center gap-1.5 text-sm font-bold">
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-ink text-paper">
              <Play className="ml-px size-3 fill-current" aria-hidden="true" />
            </span>
            {mentor.publishedVideos} videos
          </p>
          <Link href={`/mentors#${mentor.slug}`} className={buttonStyles({ variant: "paper", size: "sm" })}>
            View profile<span className="sr-only">: {mentor.name}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
