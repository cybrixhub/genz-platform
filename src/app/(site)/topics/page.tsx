import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { Container } from "@/components/ui/container";
import { TopicTile } from "@/components/cards/topic-tile";
import { getTopics } from "@/lib/data";

export const metadata: Metadata = {
  title: "Explore topics",
  description: "Explore questions, mentors and discussions by topic: careers, coding, wellbeing, money and more.",
};

export default async function TopicsPage() {
  const topics = await getTopics();

  return (
    <>
      <PageHeader
        title="Explore topics"
        description="Each topic will get its own page with mentors, top questions and live sessions in Phase 2."
      />
      <Container className="py-14 sm:py-20">
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic) => (
            <li key={topic.id} id={topic.slug} className="scroll-mt-28">
              <TopicTile topic={topic} showDescription />
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
