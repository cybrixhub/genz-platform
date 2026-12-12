import type { Category, VideoAnswer } from "@/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { VideoCard } from "@/components/cards/video-card";
import { Reveal } from "@/components/motion/reveal";
import { Rail } from "@/components/ui/rail";

export function VideoAnswers({
  videos,
  categoryMap,
}: {
  videos: VideoAnswer[];
  categoryMap: Record<string, Category>;
}) {
  return (
    <Section labelledBy="videos-title" className="border-y-[3px] border-ink bg-paper">
      <SectionHeading
        id="videos-title"
        title="Latest video answers"
        description="Real questions, answered on camera by mentors and reviewed before they go live."
        action={{ label: "Watch more", href: "/questions" }}
      />
      <Reveal>
        <Rail
          items={videos}
          getKey={(v) => v.id}
          grid="sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-4"
          render={(video) => <VideoCard video={video} category={categoryMap[video.categorySlug]} />}
        />
      </Reveal>
    </Section>
  );
}
