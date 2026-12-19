import type { Category } from "@/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { CategoryRow } from "@/components/cards/category-row";

export function Categories({ categories }: { categories: Category[] }) {
  const total = categories.reduce((sum, c) => sum + c.subtopics.length, 0);
  return (
    <Section labelledBy="categories-title" id="explore" className="border-y border-line bg-paper">
      <SectionHeading
        id="categories-title"
        title="Pick a topic"
        description={`Eight areas, ${total} subtopics.`}
        action={{ label: "All topics", href: "/topics" }}
      />
      <ul className="grid gap-3 sm:grid-cols-2">
        {categories.map((category) => (
          <li key={category.id}>
            <CategoryRow category={category} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
