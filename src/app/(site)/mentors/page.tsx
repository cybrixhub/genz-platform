import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { Container } from "@/components/ui/container";
import { MentorCard } from "@/components/cards/mentor-card";
import { getMentors } from "@/lib/data";

export const metadata: Metadata = {
  title: "Mentors",
  description: "Find a mentor who has been where you are, from engineers and designers to psychologists and founders.",
};

export default async function MentorsPage() {
  const mentors = await getMentors();

  return (
    <>
      <PageHeader
        title="Find a mentor"
        description="Every mentor is reviewed before they can answer. Search, filters and full profiles arrive with the database in Phase 2."
      />
      <Container className="py-14 sm:py-20">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {mentors.map((mentor) => (
            <li key={mentor.id}>
              <MentorCard mentor={mentor} />
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
