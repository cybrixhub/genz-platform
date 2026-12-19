import type { AppNotification } from "@/types";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

export function NotificationList({ items, now }: { items: AppNotification[]; now: Date }) {
  if (items.length === 0) {
    return <p className="px-5 py-6 text-sm text-ink-muted">No notifications yet. Updates about your questions and messages show up here.</p>;
  }
  return (
    <ul className="divide-y divide-line">
      {items.map((item) => (
        <li key={item.id} className="flex gap-3 px-5 py-3.5">
          <span
            aria-hidden="true"
            className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", item.read ? "bg-line" : "bg-brand")}
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-snug">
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
            <span className="shrink-0 font-semibold tabular-nums">{row.value}</span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-cloud">
            <div
              className="h-full rounded-full bg-brand transition-[filter] group-hover:brightness-90"
              style={{ width: `${Math.max((row.value / max) * 100, 2)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
