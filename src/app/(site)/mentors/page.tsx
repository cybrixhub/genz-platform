import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { Container } from "@/components/ui/container";
import { MentorCard } from "@/components/cards/mentor-card";
import { getMentors } from "@/lib/data";

export const metadata: Metadata = {
  title: "Mentors",
  description: "Verified scholars, psychologists, economists and researchers who answer Gen Z's questions on video.",
};

export default async function MentorsPage() {
  const mentors = await getMentors();

  return (
    <>
      <PageHeader
        title="Meet the mentors"
        description="Every mentor is approved by our team, with credentials and experience you can see. Full profiles and following arrive with accounts."
      />
      <Container className="py-14 sm:py-20">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {mentors.map((mentor) => (
            <li key={mentor.id} id={mentor.slug} className="scroll-mt-28">
              <MentorCard mentor={mentor} />
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
