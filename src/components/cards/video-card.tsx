import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import type { Category, VideoAnswer } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { toneDeep } from "@/lib/tones";
import { formatCount, formatDuration } from "@/lib/format";
import { youtubeThumbnail } from "@/lib/youtube";
import { cn } from "@/lib/utils";

/** Portrait cover, like a status update: who at the top, the question at the bottom.
 * The YouTube thumbnail sits behind a tinted overlay so the text stays readable. */
export function VideoCard({ video, category }: { video: VideoAnswer; category?: Category }) {
  return (
    <article
      className={cn(
        "group relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-2xl p-4",
        toneDeep[video.tone],
      )}
    >
      {video.youtubeId ? (
        <>
          <Image
            src={youtubeThumbnail(video.youtubeId)}
            alt=""
            fill
            unoptimized
            sizes="(min-width: 1024px) 25vw, 80vw"
            className="object-cover"
          />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/20 to-ink/80" />
        </>
      ) : null}
      <div className="relative flex items-center gap-2.5 text-sm">
        <Avatar name={video.mentorName} tone={video.tone} size="xs" className="ring-2 ring-paper/90" />
        <p className="min-w-0 leading-tight">
          <span className="block truncate font-semibold">{video.mentorName}</span>
          <span className="block text-xs text-paper/80">{category?.shortName}</span>
        </p>
      </div>
      <span
        aria-hidden="true"
        className="relative inline-flex size-14 items-center justify-center self-center rounded-full bg-paper/15 transition-colors group-hover:bg-paper/30"
      >
        <Play className="ml-0.5 size-6 fill-current" />
      </span>
      <div className="relative">
        <h3 className="text-lg font-semibold leading-snug">
          <Link href={`/questions/${video.slug}`} className="after:absolute after:inset-0 after:rounded-2xl">
            {video.title}
          </Link>
        </h3>
        <p className="mt-1.5 flex justify-between text-xs text-paper/80">
          <span>{formatCount(video.views)} views</span>
          {video.durationSeconds ? (
            <span>
              <span className="sr-only">Duration </span>
              {formatDuration(video.durationSeconds)}
            </span>
          ) : null}
        </p>
      </div>
    </article>
  );
}
