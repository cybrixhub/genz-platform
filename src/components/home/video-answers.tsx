import type { VideoAnswer } from "@/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { VideoCard } from "@/components/cards/video-card";
import { Reveal } from "@/components/motion/reveal";

export function VideoAnswers({ videos }: { videos: VideoAnswer[] }) {
  return (
    <Section labelledBy="videos-title">
      <SectionHeading
        id="videos-title"
        title="Latest video answers"
        description="Short, honest answers recorded by mentors. Most are under ten minutes."
        action={{ label: "Watch more", href: "/questions" }}
      />
      <Reveal>
        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((video) => (
            <li key={video.id}>
              <VideoCard video={video} />
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
