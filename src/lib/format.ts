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
