import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { FilterBar } from "@/components/shared/filter-bar";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { QuestionRow } from "@/components/cards/question-row";
import { getCategories, getCategoryMap, getNow, getPublicQuestions } from "@/lib/data";

export const metadata: Metadata = {
  title: "Questions",
  description: "Questions from Gen Z, answered on video by mentors. Track every question from submitted to published.",
};

export default function QuestionsPage({ searchParams }: PageProps<"/questions">) {
  return (
    <>
      <PageHeader
        title="Questions"
        description="Questions our team has approved for the public, with where each one is: assigned to a mentor, in progress, or answered on video."
      >
        <ButtonLink href="/questions/ask" className="mt-6">
          Ask a Question
        </ButtonLink>
      </PageHeader>
      <Container className="py-6 sm:py-10">
        <Suspense fallback={<div className="h-96 max-w-3xl rounded-2xl bg-cloud" aria-hidden="true" />}>
          <QuestionResults searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}

async function QuestionResults({ searchParams }: { searchParams: PageProps<"/questions">["searchParams"] }) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const topic = typeof params.topic === "string" ? params.topic : "";
  const [questions, categories, categoryMap, now] = await Promise.all([
    getPublicQuestions({ search: query || undefined, category: topic || undefined }),
    getCategories(),
    getCategoryMap(),
    getNow(),
  ]);

  return (
    <>
      <FilterBar action="/questions" query={query} topic={topic} categories={categories} placeholder="Search questions" />
      {questions.length ? (
        <ul className="card mt-6 max-w-3xl divide-y divide-line overflow-hidden rounded-2xl bg-paper">
          {questions.map((question) => (
            <li key={question.id}>
              <QuestionRow question={question} category={categoryMap[question.categorySlug]} now={now} showExcerpt />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 max-w-3xl rounded-2xl bg-cloud p-6 text-ink-soft">
          {query || topic
            ? "No public questions match that search yet."
            : "No public questions yet. Questions appear here once our team approves them."}
        </p>
      )}
    </>
  );
}
