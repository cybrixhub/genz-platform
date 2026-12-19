"use client";

import { useState, useTransition, type ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import type { ActionResult } from "@/lib/actions/member";
import { cn } from "@/lib/utils";

export const actionStyles = {
  primary: "border-brand bg-brand text-paper hover:bg-brand-deep",
  paper: "border-line bg-paper text-ink hover:bg-cloud",
  soft: "border-cloud bg-cloud text-ink hover:border-line",
  danger: "border-line bg-paper text-rose-deep hover:bg-cloud",
} as const;

export function actionButtonStyles(variant: keyof typeof actionStyles = "paper", className?: string) {
  return cn(
    "inline-flex h-10 items-center justify-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
    actionStyles[variant],
    className,
  );
}

/**
 * Runs a server action (already bound to its arguments) and shows its result:
 * a spinner while it runs, the error underneath if it fails. On success the
 * action refreshes the page, so the new state comes from the database.
 */
export function ActionButton({
  action,
  children,
  variant = "paper",
  confirm,
  className,
  label,
}: {
  action: () => Promise<ActionResult>;
  children: ReactNode;
  variant?: keyof typeof actionStyles;
  /** Asks before running, for actions that are hard to undo. */
  confirm?: string;
  className?: string;
  /** Accessible name when the visible text alone is ambiguous. */
  label?: string;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <span className="inline-flex flex-col gap-1">
      <button
        type="button"
        aria-label={label}
        disabled={pending}
        aria-busy={pending}
        onClick={() => {
          if (confirm && !window.confirm(confirm)) return;
          setError(null);
          start(async () => {
            const result = await action();
            if (!result.ok) setError(result.error);
          });
        }}
        className={actionButtonStyles(variant, className)}
      >
        {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
        {children}
      </button>
      {error ? (
        <span role="alert" className="max-w-xs text-xs font-medium text-rose-deep">
          {error}
        </span>
      ) : null}
    </span>
  );
}
