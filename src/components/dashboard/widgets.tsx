import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import type { AppNotification } from "@/types";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * An action that needs a signed-in account (accept, assign, publish…).
 * Rendered disabled and labelled honestly until accounts launch.
 */
export function LockedAction({
  children,
  variant = "paper",
  className,
}: {
  children: ReactNode;
  variant?: "primary" | "paper" | "amber";
  className?: string;
}) {
  return (
    <button
      type="button"
      disabled
      title="Available when sign-in launches"
      className={cn(
        "inline-flex h-10 cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border-2 border-ink px-3.5 font-display text-[0.8125rem] font-bold opacity-80",
        variant === "primary" && "bg-violet text-paper",
        variant === "amber" && "bg-amber text-ink",
        variant === "paper" && "bg-paper text-ink",
        className,
      )}
    >
      {children}
      <Lock className="size-3.5 opacity-70" strokeWidth={2.75} aria-hidden="true" />
      <span className="sr-only">(available when sign-in launches)</span>
    </button>
  );
}

export function NotificationList({ items, now }: { items: AppNotification[]; now: Date }) {
  return (
    <ul className="grid gap-2">
      {items.map((item) => (
        <li
          key={item.id}
          className={cn(
            "flex gap-3 rounded-2xl border-2 p-3.5",
            item.read ? "border-ink/15 bg-paper" : "border-ink bg-lilac",
          )}
        >
          <span
            aria-hidden="true"
            className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", item.read ? "bg-ink/20" : "bg-violet")}
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold leading-snug">
              {item.read ? null : <span className="sr-only">Unread: </span>}
              {item.title}
            </p>
            <p className="mt-0.5 text-sm leading-snug text-ink-soft">{item.body}</p>
            <time dateTime={item.at} className="mt-1 block text-xs font-semibold text-ink-muted">
              {formatRelative(item.at, now)}
            </time>
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * Single-series horizontal bars (magnitude), one hue, thin rounded marks.
 * Every row carries its label and value as text, so the list itself is the
 * accessible table; the native tooltip repeats the exact figure on hover.
 */
export function BarList({
  rows,
  unit,
  label,
}: {
  rows: { key: string; label: string; value: number }[];
  unit: string;
  label: string;
}) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul aria-label={label} className="grid gap-3">
      {rows.map((row) => (
        <li key={row.key} title={`${row.label}: ${row.value} ${unit}`} className="group">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate font-semibold">{row.label}</span>
            <span className="shrink-0 font-display font-extrabold tabular-nums">{row.value}</span>
          </div>
          <div className="mt-1.5 h-2.5 rounded-full bg-cloud">
            <div
              className="h-full rounded-full bg-violet transition-[filter] group-hover:brightness-90"
              style={{ width: `${Math.max((row.value / max) * 100, 2)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
