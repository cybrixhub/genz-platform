/**
 * Deterministic formatters. They take an explicit reference date so
 * rendering stays static-friendly (no `new Date()` during prerender).
 */

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

export function formatCount(value: number): string {
  return compact.format(value);
}

export function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function formatRelative(iso: string, now: Date): string {
  const diffMs = now.getTime() - new Date(iso).getTime();
  const minutes = Math.round(diffMs / 60_000);
  if (minutes < 60) return `${Math.max(minutes, 1)}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

export function formatSessionDate(iso: string) {
  const date = new Date(iso);
  return {
    day: new Intl.DateTimeFormat("en", { day: "numeric", timeZone: "UTC" }).format(date),
    month: new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" }).format(date),
    weekday: new Intl.DateTimeFormat("en", { weekday: "long", timeZone: "UTC" }).format(date),
    time: new Intl.DateTimeFormat("en", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
      timeZoneName: "short",
    }).format(date),
  };
}

/** "Due in 2d", "Due in 5h", "Overdue by 1d", relative to a reference date. */
export function formatDue(iso: string, now: Date): { label: string; overdue: boolean; soon: boolean } {
  const diffHours = (new Date(iso).getTime() - now.getTime()) / 3_600_000;
  const abs = Math.abs(diffHours);
  const span = abs < 24 ? `${Math.max(Math.round(abs), 1)}h` : `${Math.round(abs / 24)}d`;
  return diffHours < 0
    ? { label: `Overdue by ${span}`, overdue: true, soon: false }
    : { label: `Due in ${span}`, overdue: false, soon: diffHours < 36 };
}

/** "11 Dec, 10:15 UTC" */
export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(iso)) + " UTC";
}

/** "18:05", the timestamp inside a chat bubble. */
export function formatClock(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date(iso));
}

/** "Today", "Yesterday" or "9 December": the day divider in a chat. */
export function formatDay(iso: string, now: Date): string {
  const day = (d: Date) => Math.floor(d.getTime() / 86_400_000);
  const ago = day(now) - day(new Date(iso));
  if (ago === 0) return "Today";
  if (ago === 1) return "Yesterday";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(iso));
}
