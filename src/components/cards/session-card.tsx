import Link from "next/link";
import { Clock, Radio } from "lucide-react";
import type { LiveSession } from "@/types";
import { toneSolid } from "@/lib/tones";
import { formatSessionDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export function SessionCard({ session }: { session: LiveSession }) {
  const date = formatSessionDate(session.startsAt);

  return (
    <article className="chunky flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-paper">
      <div className={cn("flex items-center justify-between border-b-[2.5px] border-ink px-5 py-4", toneSolid[session.tone])}>
        <time dateTime={session.startsAt} className="flex items-baseline gap-2 font-display">
          <span className="text-4xl font-black leading-none tracking-[-0.05em]">{date.day}</span>
          <span className="text-sm font-bold">{date.month}</span>
        </time>
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 text-xs font-bold text-ink">
          <Radio className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
          Live
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-extrabold leading-snug tracking-[-0.02em]">{session.title}</h3>
        <p className="mt-1.5 text-sm text-ink-muted">
          with <span className="font-bold text-ink">{session.hostName}</span>
        </p>
        <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-ink-soft">
          <Clock className="size-4" strokeWidth={2.5} aria-hidden="true" />
          {date.weekday}, {date.time} · {session.durationMinutes} min
        </p>
        <Link
          href="/register"
          className="mt-auto inline-flex pt-5 font-display text-sm font-bold text-violet-deep underline decoration-2 underline-offset-4 hover:text-violet"
        >
          Save my spot<span className="sr-only">: {session.title}</span>
        </Link>
      </div>
    </article>
  );
}
