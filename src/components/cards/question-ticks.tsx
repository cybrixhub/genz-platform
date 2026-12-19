import { Check, CheckCheck } from "lucide-react";
import type { QuestionStatus } from "@/types";
import { questionStatus } from "@/lib/status";
import { cn } from "@/lib/utils";

/**
 * Question status in the language of a chat app: one tick while it is with
 * our team, two once a mentor has it, two blue when the answer is out.
 * The label is always written next to it, so colour is never the only cue.
 */
export function QuestionTicks({ status, className }: { status: QuestionStatus; className?: string }) {
  const { label, step } = questionStatus[status];
  const Icon = step >= 3 && status !== "closed" ? CheckCheck : Check;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1",
        status === "published" ? "font-medium text-tick" : "text-ink-muted",
        className,
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}
