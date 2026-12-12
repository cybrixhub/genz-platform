import Link from "next/link";
import { Play } from "lucide-react";
import type { Category, Question } from "@/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { QuestionCard } from "@/components/cards/question-card";
import { Reveal } from "@/components/motion/reveal";
import { Rail } from "@/components/ui/rail";

/** Most discussed questions, recently answered ones, and popular topics. */
export function Trending({
  mostDiscussed,
  recentlyAnswered,
  categoryMap,
  now,
}: {
  mostDiscussed: Question[];
  recentlyAnswered: Question[];
  categoryMap: Record<string, Category>;
  now: Date;
}) {
  const popularTopics = [...new Set(mostDiscussed.map((q) => q.subtopic))];

  return (
    <Section labelledBy="trending-title">
      <SectionHeading
        id="trending-title"
        title="Trending questions"
        description="What Gen Z is asking right now. Some answered, some on their way."
        action={{ label: "Browse questions", href: "/questions" }}
      />

      <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <section aria-labelledby="most-discussed" className="min-w-0">
          <h3 id="most-discussed" className="sr-only">
            Most discussed
          </h3>
          <Reveal>
            <Rail
              items={mostDiscussed}
              getKey={(q) => q.id}
              grid="sm:grid-cols-2"
              render={(question) => (
                <QuestionCard question={question} category={categoryMap[question.categorySlug]} now={now} />
              )}
            />
          </Reveal>
        </section>

        <Reveal delay={0.08}>
          <aside className="chunky flex h-full flex-col rounded-[1.75rem] bg-ink p-6 text-paper sm:p-7">
            <h3 className="font-display text-2xl font-black tracking-[-0.04em]">Recently answered</h3>
            <ul className="mt-5 divide-y-2 divide-paper/15">
              {recentlyAnswered.map((question) => (
                <li key={question.id} className="py-4 first:pt-0">
                  <Link href="/questions" className="group flex gap-3">
                    <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-paper bg-cyan text-ink">
                      <Play className="ml-px size-3.5 fill-current" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block font-bold leading-snug group-hover:underline">{question.title}</span>
                      <span className="mt-1 block text-sm text-paper/65">by {question.mentorName}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <h3 className="mt-auto pt-6 font-display text-lg font-extrabold">Popular topics</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {popularTopics.map((topic) => (
                <li key={topic} className="rounded-full border-2 border-paper bg-amber px-3 py-1 text-sm font-bold text-ink">
                  {topic}
                </li>
              ))}
            </ul>
          </aside>
        </Reveal>
      </div>
    </Section>
  );
}
