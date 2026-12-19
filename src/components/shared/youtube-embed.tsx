import { youtubeEmbedUrl } from "@/lib/youtube";

/** Responsive 16:9 YouTube player (privacy-enhanced domain, no cookies until play). */
export function YouTubeEmbed({ id, title }: { id: string; title: string }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-ink">
      <iframe
        src={youtubeEmbedUrl(id)}
        title={title}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="absolute inset-0 size-full"
      />
    </div>
  );
}
