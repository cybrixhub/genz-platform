import type { Category, Discussion } from "@/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { DiscussionCard } from "@/components/cards/discussion-card";
import { Sticker } from "@/components/ui/chip";
import { Reveal } from "@/components/motion/reveal";
import { Rail } from "@/components/ui/rail";

export function Discussions({
  discussions,
  categoryMap,
  now,
}: {
  discussions: Discussion[];
  categoryMap: Record<string, Category>;
  now: Date;
}) {
  return (
    <Section labelledBy="discussions-title">
      <SectionHeading
        id="discussions-title"
        title="Community discussions"
        description="Disagree as much as you like. Just do it respectfully: no attacks, no hate, real arguments only."
        sticker={
          <Sticker tone="bubblegum" tilt={3}>
            Respectful disagreement only
          </Sticker>
        }
      />
      <Reveal>
        <Rail
          items={discussions}
          getKey={(d) => d.id}
          grid="sm:grid-cols-2 lg:grid-cols-3"
          itemClassName="[&>article]:h-full"
          render={(discussion) => (
            <DiscussionCard discussion={discussion} category={categoryMap[discussion.categorySlug]} now={now} />
          )}
        />
      </Reveal>
    </Section>
  );
}
