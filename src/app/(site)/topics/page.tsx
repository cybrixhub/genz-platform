import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { Container } from "@/components/ui/container";
import { CategoryIcon } from "@/components/cards/category-icon";
import { getCategories } from "@/lib/data";
import { toneSoft } from "@/lib/tones";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Explore topics",
  description:
    "Religion and faith, ideologies, culture, psychology, science and technology, career, relationships, and Pakistan's contemporary issues.",
};

export default async function TopicsPage() {
  const categories = await getCategories();
  const total = categories.reduce((sum, c) => sum + c.subtopics.length, 0);

  return (
    <>
      <PageHeader
        title="Explore topics"
        description={`${categories.length} topic areas and ${total} subtopics. Pick one and see the questions, mentors and videos behind it.`}
      >
        <nav aria-label="Jump to a topic" className="mt-6">
          <ul className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <li key={category.id}>
                <a
                  href={`#${category.slug}`}
                  className="inline-flex rounded-full bg-brand-soft px-4 py-2 text-sm font-medium text-brand-deep hover:bg-brand-soft/70"
                >
                  {category.shortName}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      <Container className="py-4 sm:py-8">
        <div className="divide-y divide-line">
          {categories.map((category) => (
            <section
              key={category.id}
              id={category.slug}
              aria-labelledby={`${category.slug}-title`}
              className="grid gap-4 py-7 lg:grid-cols-[20rem_1fr] lg:gap-10"
            >
              <div className="flex gap-3.5">
                <span
                  className={cn(
                    "inline-flex size-12 shrink-0 items-center justify-center rounded-full",
                    toneSoft[category.tone],
                  )}
                >
                  <CategoryIcon name={category.icon} className="size-5" />
                </span>
                <div>
                  <h2 id={`${category.slug}-title`} className="text-xl font-bold leading-snug">
                    {category.name}
                  </h2>
                  <p className="mt-1 text-ink-muted">{category.description}</p>
                </div>
              </div>
              <ul className="flex flex-wrap content-start gap-2">
                {category.subtopics.map((topic) => (
                  <li key={topic} className="card rounded-full bg-paper px-3.5 py-1.5 text-[0.9375rem]">
                    {topic}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Container>
    </>
  );
}
