import type { Category, VideoAnswer } from "@/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { VideoCard } from "@/components/cards/video-card";
import { Rail } from "@/components/ui/rail";

export function VideoAnswers({
  videos,
  categoryMap,
}: {
  videos: VideoAnswer[];
  categoryMap: Record<string, Category>;
}) {
  return (
    <Section labelledBy="videos-title">
      <SectionHeading
        id="videos-title"
        title="Latest video answers"
        description="Recorded by mentors, checked by our team."
        action={{ label: "See more", href: "/questions" }}
      />
      <Rail
        items={videos}
        getKey={(v) => v.id}
        grid="sm:grid-cols-2 lg:grid-cols-4"
        itemClassName="w-[66%] max-w-[17rem]"
        render={(video) => <VideoCard video={video} category={categoryMap[video.categorySlug]} />}
      />
    </Section>
  );
}
