import Link from "next/link";
import { Eye, Play } from "lucide-react";
import type { Accent, VideoAnswer } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { formatCount, formatDuration } from "@/lib/format";
import { cn, initials } from "@/lib/utils";

const thumbTone: Record<Accent, string> = {
  violet: "bg-[linear-gradient(135deg,#e1defd_0%,#c9c3fb_100%)] text-violet/25",
  cyan: "bg-[linear-gradient(135deg,#dff3f6_0%,#b5e3ea_100%)] text-cyan-700/20",
  amber: "bg-[linear-gradient(135deg,#fff1df_0%,#ffd9ad_100%)] text-amber-700/20",
  midnight: "bg-[linear-gradient(135deg,#1f2937_0%,#111827_100%)] text-white/10",
};

/** Video answer card. The thumbnail is pure CSS until real video exists. */
export function VideoCard({ video }: { video: VideoAnswer }) {
  return (
    <article className="group relative flex flex-col">
      <div
        className={cn(
          "relative aspect-[16/10] overflow-hidden rounded-[var(--radius-card)] ring-1 ring-line",
          thumbTone[video.accent],
        )}
      >
        <span
          aria-hidden="true"
          className="absolute -bottom-6 -left-2 font-display text-[9rem] font-bold leading-none tracking-tighter"
        >
          {initials(video.mentorName)}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 m-auto inline-flex size-16 items-center justify-center rounded-full bg-white/95 text-midnight shadow-[var(--shadow-lift)] transition-transform duration-300 group-hover:scale-105"
        >
          <Play className="ml-0.5 size-6 fill-current" />
        </span>
        <span className="absolute bottom-3 right-3 rounded-md bg-midnight/85 px-2 py-1 text-xs font-semibold text-white">
          <span className="sr-only">Duration </span>
          {formatDuration(video.durationSeconds)}
        </span>
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-ink">
          {video.topic}
        </span>
      </div>

      <h3 className="mt-4 text-lg font-semibold leading-snug text-ink">
        <Link
          href="/questions"
          className="after:absolute after:inset-0 group-hover:text-violet-700 focus-visible:outline-none"
        >
          {video.title}
        </Link>
      </h3>
      <div className="mt-3 flex items-center justify-between gap-3 text-sm">
        <span className="flex min-w-0 items-center gap-2 text-ink-muted">
          <Avatar name={video.mentorName} accent={video.accent} size="xs" />
          <span className="truncate">
            {video.mentorName}, {video.mentorHeadline}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1 text-ink-subtle">
          <Eye className="size-4" aria-hidden="true" />
          {formatCount(video.views)}
          <span className="sr-only">views</span>
        </span>
      </div>
    </article>
  );
}
