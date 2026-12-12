import Link from "next/link";
import { Eye, Play } from "lucide-react";
import type { Category, VideoAnswer } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { toneSolid } from "@/lib/tones";
import { formatCount, formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Thumbnail drawn in CSS, styled like a bold creator thumbnail. */
export function VideoCard({ video, category }: { video: VideoAnswer; category?: Category }) {
  return (
    <article className="group relative flex flex-col">
      <div
        className={cn(
          "chunky press relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-[1.5rem] p-5",
          toneSolid[video.tone],
        )}
      >
        <span className="self-start rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 text-xs font-bold text-ink">
          {category?.shortName ?? "Video"}
        </span>
        <h3 className="line-clamp-3 py-3 font-display text-[1.35rem] font-black leading-[1.05] tracking-[-0.04em] sm:text-[1.45rem]">
          <Link href="/questions" className="after:absolute after:inset-0 focus-visible:outline-none">
            {video.title}
          </Link>
        </h3>
        <div className="flex items-end justify-between">
          <span
            aria-hidden="true"
            className="inline-flex size-14 items-center justify-center rounded-full border-[2.5px] border-ink bg-paper text-ink transition-transform duration-300 group-hover:scale-110"
          >
            <Play className="ml-1 size-6 fill-current" />
          </span>
          <span className="rounded-lg border-2 border-ink bg-ink px-2 py-0.5 text-xs font-bold text-paper">
            <span className="sr-only">Duration </span>
            {formatDuration(video.durationSeconds)}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 px-1 text-sm font-semibold">
        <span className="flex min-w-0 items-center gap-2">
          <Avatar name={video.mentorName} tone={video.tone} size="xs" />
          <span className="truncate">{video.mentorName}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1 text-ink-muted">
          <Eye className="size-4" strokeWidth={2.5} aria-hidden="true" />
          {formatCount(video.views)}
          <span className="sr-only">views</span>
        </span>
      </div>
    </article>
  );
}
