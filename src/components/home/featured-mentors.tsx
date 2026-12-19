import type { Mentor } from "@/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { MentorCard } from "@/components/cards/mentor-card";
import { Rail } from "@/components/ui/rail";

export function FeaturedMentors({ mentors }: { mentors: Mentor[] }) {
  return (
    <Section labelledBy="mentors-title" className="border-t border-line">
      <SectionHeading
        id="mentors-title"
        title="Who answers"
        description="Scholars, psychologists and economists with credentials you can check."
        action={{ label: "All mentors", href: "/mentors" }}
      />
      <Rail
        items={mentors}
        getKey={(m) => m.id}
        grid="sm:grid-cols-2 lg:grid-cols-3"
        render={(mentor) => <MentorCard mentor={mentor} compact />}
      />
    </Section>
  );
}
