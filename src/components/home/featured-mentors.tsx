import type { Mentor } from "@/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { MentorCard } from "@/components/cards/mentor-card";
import { Reveal } from "@/components/motion/reveal";
import { Rail } from "@/components/ui/rail";

export function FeaturedMentors({ mentors }: { mentors: Mentor[] }) {
  return (
    <Section labelledBy="mentors-title" className="border-y-[3px] border-ink bg-lilac">
      <SectionHeading
        id="mentors-title"
        title="Featured mentors"
        description="Scholars, psychologists, economists and researchers with credentials you can check."
        action={{ label: "All mentors", href: "/mentors" }}
      />
      <Reveal>
        <Rail items={mentors} getKey={(m) => m.id} render={(mentor) => <MentorCard mentor={mentor} />} />
      </Reveal>
    </Section>
  );
}
