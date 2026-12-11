import Link from "next/link";
import { Clock } from "lucide-react";
import type { LiveSession } from "@/types";
import { Badge } from "@/components/ui/badge";
import { formatSessionDate } from "@/lib/format";

export function SessionCard({ session }: { session: LiveSession }) {
  const date = formatSessionDate(session.startsAt);
  const seatsLeft = session.seatsTotal - session.seatsTaken;
  const filled = Math.round((session.seatsTaken / session.seatsTotal) * 100);

  return (
    <article className="flex gap-4 rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-line">
      <time
        dateTime={session.startsAt}
        className="flex w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-amber-50 py-3 text-amber-700"
      >
        <span className="text-xs font-semibold">{date.month}</span>
        <span className="font-display text-3xl font-semibold leading-none text-ink">{date.day}</span>
      </time>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="amber">{session.format}</Badge>
          <span className="flex items-center gap-1 text-xs text-ink-subtle">
            <Clock className="size-3.5" aria-hidden="true" />
            {date.weekday}, {date.time}
          </span>
        </div>
        <h3 className="mt-2 font-display text-base font-semibold leading-snug text-ink sm:text-lg">{session.title}</h3>
        <p className="mt-1 text-sm text-ink-muted">
          With {session.hostName}, {session.hostHeadline.toLowerCase()}
        </p>

        <div className="mt-4 flex items-center gap-3">
          <div
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-cloud"
            role="progressbar"
            aria-label="Seats taken"
            aria-valuenow={filled}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-full rounded-full bg-amber" style={{ width: `${filled}%` }} />
          </div>
          <span className="shrink-0 text-xs font-medium text-ink-muted">{seatsLeft} spots left</span>
        </div>
        <Link
          href="/register"
          className="mt-4 inline-flex text-sm font-semibold text-violet-700 underline-offset-4 hover:underline"
        >
          Reserve a spot<span className="sr-only">: {session.title}</span>
        </Link>
      </div>
    </article>
  );
}
