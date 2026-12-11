import type { Topic } from "@/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { TopicTile } from "@/components/cards/topic-tile";
import { Reveal } from "@/components/motion/reveal";

export function ExploreTopics({ topics }: { topics: Topic[] }) {
  return (
    <Section labelledBy="topics-title" className="bg-white">
      <SectionHeading
        id="topics-title"
        title="Explore by topic"
        description="Start with what's on your mind. Every topic has its own mentors, questions and discussions."
        action={{ label: "All topics", href: "/topics" }}
      />
      <Reveal>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {topics.map((topic) => (
            <li key={topic.id}>
              <TopicTile topic={topic} />
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
