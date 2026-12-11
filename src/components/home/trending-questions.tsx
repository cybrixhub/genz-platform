import type { Question } from "@/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { QuestionRow } from "@/components/cards/question-row";
import { Reveal } from "@/components/motion/reveal";

export function TrendingQuestions({ questions, now }: { questions: Question[]; now: Date }) {
  return (
    <Section labelledBy="trending-title" className="pt-0 sm:pt-0">
      <SectionHeading
        id="trending-title"
        title="Trending questions"
        description="What people are asking this week, ranked by the community."
        action={{ label: "Browse all questions", href: "/questions" }}
      />
      <Reveal>
        <ol className="divide-y divide-line overflow-hidden rounded-[var(--radius-panel)] bg-white ring-1 ring-line">
          {questions.map((question) => (
            <li key={question.id}>
              <QuestionRow question={question} now={now} />
            </li>
          ))}
        </ol>
      </Reveal>
    </Section>
  );
}
