import { Check } from "lucide-react";
import type { AssignmentStatus, QuestionStatus, StatusEvent, VideoStatus } from "@/types";
import { Chip } from "@/components/ui/chip";
import { QUESTION_STEPS, assignmentStatus, questionStatus, videoStatus } from "@/lib/status";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export function StatusPill({ status }: { status: QuestionStatus }) {
  const s = questionStatus[status];
  return <Chip tone={s.tone}>{s.label}</Chip>;
}

export function VideoPill({ status }: { status: VideoStatus }) {
  const s = videoStatus[status];
  return <Chip tone={s.tone}>{s.label}</Chip>;
}

export function AssignmentPill({ status }: { status: AssignmentStatus }) {
  const s = assignmentStatus[status];
  return <Chip tone={s.tone}>{s.label}</Chip>;
}

/** Eight-segment progress bar from "submitted" to "published". */
export function StatusTracker({ status, className }: { status: QuestionStatus; className?: string }) {
  const { step, label } = questionStatus[status];
  const closed = status === "closed";
  const done = closed ? 0 : step;

  return (
    <div className={className}>
      <div
        role="img"
        aria-label={closed ? "Closed" : `Step ${step} of ${QUESTION_STEPS}: ${label}`}
        className="flex gap-1"
      >
        {Array.from({ length: QUESTION_STEPS }, (_, i) => (
          <span
            key={i}
            className={cn(
              "h-2.5 flex-1 rounded-full border-2 border-ink",
              i < done ? (done === QUESTION_STEPS ? "bg-violet" : "bg-amber") : "bg-paper",
            )}
          />
        ))}
      </div>
      <p className="mt-1.5 text-xs font-bold text-ink-muted">
        {closed ? "Closed" : `Step ${step} of ${QUESTION_STEPS}`}
      </p>
    </div>
  );
}

/** Vertical history of a question's status changes. */
export function StatusTimeline({ history }: { history: StatusEvent[] }) {
  return (
    <ol className="relative grid gap-4 before:absolute before:bottom-2 before:left-[0.6875rem] before:top-2 before:w-0.5 before:bg-ink/20">
      {[...history].reverse().map((event, index) => (
        <li key={event.status + event.at} className="relative flex gap-3">
          <span
            className={cn(
              "relative z-10 inline-flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-ink",
              index === 0 ? "bg-amber" : "bg-paper",
            )}
          >
            <Check className="size-3" strokeWidth={3.5} aria-hidden="true" />
          </span>
          <div className="min-w-0 pt-0.5">
            <p className="text-sm font-bold leading-tight">{questionStatus[event.status].label}</p>
            <time dateTime={event.at} className="text-xs text-ink-muted">
              {formatDateTime(event.at)}
            </time>
          </div>
        </li>
      ))}
    </ol>
  );
}

const VIDEO_FLOW: VideoStatus[] = ["draft", "submitted", "under_review", "approved", "published"];

/** Draft → Submitted → Under review → Approved → Published, with "changes requested" shown inline. */
export function VideoFlow({ status }: { status: VideoStatus }) {
  const current = status === "rejected" ? 0 : VIDEO_FLOW.indexOf(status);
  return (
    <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.6875rem] font-bold" aria-label="Video workflow">
      {VIDEO_FLOW.map((step, i) => (
        <li key={step} className="flex items-center gap-1.5">
          <span
            aria-current={i === current ? "step" : undefined}
            className={cn(
              "rounded-full border-2 px-2 py-px",
              i < current && "border-ink bg-ink text-paper",
              i === current && (status === "rejected" ? "border-ink bg-bubblegum" : "border-ink bg-amber"),
              i > current && "border-ink/25 text-ink-muted",
            )}
          >
            {i === current && status === "rejected" ? "Changes requested" : videoStatus[step].label}
          </span>
          {i < VIDEO_FLOW.length - 1 ? <span aria-hidden="true" className="text-ink/30">→</span> : null}
        </li>
      ))}
    </ol>
  );
}
