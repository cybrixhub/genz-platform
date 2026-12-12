import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { Container } from "@/components/ui/container";
import { CategoryIcon } from "@/components/cards/category-icon";
import { Sticker } from "@/components/ui/chip";
import { getCategories } from "@/lib/data";
import { toneSolid } from "@/lib/tones";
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
        sticker={
          <Sticker tone="cyan" tilt={-3}>
            Every question has a home
          </Sticker>
        }
      >
        <nav aria-label="Jump to a topic" className="mt-8">
          <ul className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <li key={category.id}>
                <a
                  href={`#${category.slug}`}
                  className="chunky-sm press inline-flex rounded-full bg-paper px-3.5 py-1.5 font-display text-xs font-bold sm:text-sm"
                >
                  {category.shortName}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      <Container className="grid gap-10 py-14 sm:py-20">
        {categories.map((category) => (
          <section
            key={category.id}
            id={category.slug}
            aria-labelledby={`${category.slug}-title`}
            className="chunky-lg overflow-hidden rounded-[2rem] bg-paper"
          >
            <div className={cn("flex flex-col gap-5 border-b-[3px] border-ink p-6 sm:flex-row sm:items-center sm:p-8", toneSolid[category.tone])}>
              <span className="inline-flex size-16 shrink-0 items-center justify-center rounded-2xl border-[3px] border-ink bg-paper text-ink">
                <CategoryIcon name={category.icon} className="size-8" />
              </span>
              <div>
                <h2 id={`${category.slug}-title`} className="text-2xl font-black leading-tight tracking-[-0.04em] sm:text-3xl">
                  {category.name}
                </h2>
                <p className="mt-1.5 font-medium opacity-90">{category.description}</p>
              </div>
              <span className="font-display text-6xl font-black leading-none opacity-40 sm:ml-auto">{category.letter}</span>
            </div>
            <ul className="flex flex-wrap gap-2.5 p-6 sm:p-8">
              {category.subtopics.map((topic) => (
                <li
                  key={topic}
                  className="rounded-full border-2 border-ink bg-cloud px-3.5 py-1.5 text-sm font-bold"
                >
                  {topic}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Container>
    </>
  );
}
