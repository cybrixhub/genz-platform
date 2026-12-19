import Link from "next/link";
import type { LiveSession } from "@/types";
import { formatSessionDate } from "@/lib/format";

export function SessionRow({ session }: { session: LiveSession }) {
  const date = formatSessionDate(session.startsAt);
  return (
    <article className="flex items-center gap-3 px-4 py-4 sm:gap-4 sm:px-5">
      <time
        dateTime={session.startsAt}
        className="flex w-12 shrink-0 flex-col items-center rounded-xl bg-live-soft py-1.5 text-live"
      >
        <span className="text-lg font-bold leading-tight">{date.day}</span>
        <span className="text-xs font-medium leading-tight">{date.month}</span>
      </time>
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold leading-snug">{session.title}</h3>
        <p className="mt-0.5 text-sm text-ink-muted">
          {session.hostName}, {date.weekday} {date.time}
        </p>
      </div>
      <Link
        href="/register"
        className="inline-flex h-10 shrink-0 items-center rounded-full bg-brand-soft px-4 text-sm font-semibold text-brand-deep hover:bg-brand-soft/70"
      >
        Join<span className="sr-only">: {session.title}</span>
      </Link>
    </article>
  );
}
