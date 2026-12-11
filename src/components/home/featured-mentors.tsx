import type { Mentor } from "@/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { MentorCard } from "@/components/cards/mentor-card";
import { Reveal } from "@/components/motion/reveal";

export function FeaturedMentors({ mentors }: { mentors: Mentor[] }) {
  return (
    <Section labelledBy="mentors-title">
      <SectionHeading
        id="mentors-title"
        title="Mentors who've been where you are"
        description="Engineers, designers, psychologists and founders who answer because someone once answered them."
        action={{ label: "See all mentors", href: "/mentors" }}
      />
      <Reveal>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {mentors.map((mentor) => (
            <li key={mentor.id}>
              <MentorCard mentor={mentor} />
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
