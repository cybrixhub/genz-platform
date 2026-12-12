import type { Category } from "@/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { CategoryTile } from "@/components/cards/category-tile";
import { Reveal } from "@/components/motion/reveal";
import { Rail } from "@/components/ui/rail";

export function Categories({ categories }: { categories: Category[] }) {
  const total = categories.reduce((sum, c) => sum + c.subtopics.length, 0);

  return (
    <Section labelledBy="categories-title" id="explore">
      <SectionHeading
        id="categories-title"
        title="Eight big topics. No off-limits questions."
        description={`${total} subtopics, from the existence of God to Pakistan's economy. Every one has its own mentors.`}
        action={{ label: "See every topic", href: "/topics" }}
      />
      <Reveal>
        <Rail
          items={categories}
          getKey={(c) => c.id}
          label="Topic categories"
          grid="sm:grid-cols-2 lg:grid-cols-4"
          render={(category) => <CategoryTile category={category} />}
        />
      </Reveal>
    </Section>
  );
}
