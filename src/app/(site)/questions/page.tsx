import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { QuestionRow } from "@/components/cards/question-row";
import { getTrendingQuestions, referenceNow } from "@/lib/data";

export const metadata: Metadata = {
  title: "Questions",
  description: "Browse real questions from students and young adults, answered by mentors in writing and on video.",
};

export default async function QuestionsPage() {
  const questions = await getTrendingQuestions();

  return (
    <>
      <PageHeader
        title="Questions"
        description="Sorted by community votes. Filters, search and individual question pages come in Phase 2."
      >
        <ButtonLink href="/questions/ask" className="mt-8">
          Ask a question
        </ButtonLink>
      </PageHeader>
      <Container className="py-14 sm:py-20">
        <ol className="divide-y divide-line overflow-hidden rounded-[var(--radius-panel)] bg-white ring-1 ring-line">
          {questions.map((question) => (
            <li key={question.id}>
              <QuestionRow question={question} now={referenceNow} />
            </li>
          ))}
        </ol>
      </Container>
    </>
  );
}
