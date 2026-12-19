import type { Category, Question } from "@/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { QuestionRow } from "@/components/cards/question-row";

/** Most discussed open questions next to the latest answered ones, as two chat lists. */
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
  const lists = [
    { title: "Being discussed now", questions: mostDiscussed },
    { title: "Recently answered", questions: recentlyAnswered },
  ].filter((list) => list.questions.length > 0);
  return (
    <Section labelledBy="trending-title">
      <SectionHeading
        id="trending-title"
        title="What people are asking"
        action={{ label: "All questions", href: "/questions" }}
      />
      <div className={lists.length > 1 ? "grid gap-5 lg:grid-cols-2 lg:items-start" : "max-w-3xl"}>
        {lists.map((list) => (
          <div key={list.title} className="card min-w-0 overflow-hidden rounded-2xl bg-paper">
            <h3 className="px-4 pb-1 pt-4 text-lg font-bold sm:px-5">{list.title}</h3>
            <ul className="divide-y divide-line">
              {list.questions.map((question) => (
                <li key={question.id}>
                  <QuestionRow question={question} category={categoryMap[question.categorySlug]} now={now} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
