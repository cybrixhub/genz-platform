import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { QuestionCard } from "@/components/cards/question-card";
import { getCategoryMap, getTrendingQuestions, referenceNow } from "@/lib/data";

export const metadata: Metadata = {
  title: "Questions",
  description: "Questions from Gen Z, answered on video by mentors. Track every question from submitted to published.",
};

export default async function QuestionsPage() {
  const [questions, categoryMap] = await Promise.all([getTrendingQuestions(), getCategoryMap()]);

  return (
    <>
      <PageHeader
        title="Questions"
        description="Every question shows where it is: submitted, assigned to a mentor, in progress, or answered. Search and filters arrive with the database."
      >
        <ButtonLink href="/questions/ask" size="lg" className="mt-8">
          Ask a Question
        </ButtonLink>
      </PageHeader>
      <Container className="py-14 sm:py-20">
        <ul className="grid gap-6 md:grid-cols-2">
          {questions.map((question) => (
            <li key={question.id}>
              <QuestionCard question={question} category={categoryMap[question.categorySlug]} now={referenceNow} />
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
