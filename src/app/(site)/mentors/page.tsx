import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { FilterBar } from "@/components/shared/filter-bar";
import { Container } from "@/components/ui/container";
import { MentorCard } from "@/components/cards/mentor-card";
import { getCategories, getMentors } from "@/lib/data";

export const metadata: Metadata = {
  title: "Mentors",
  description: "Verified scholars, psychologists, economists and researchers who answer Gen Z's questions on video.",
};

export default function MentorsPage({ searchParams }: PageProps<"/mentors">) {
  return (
    <>
      <PageHeader
        title="Meet the mentors"
        description="Every mentor is approved by our team, with credentials and experience you can see. Follow the ones you trust."
      />
      <Container className="py-8 sm:py-12">
        <Suspense fallback={<div className="h-96 rounded-2xl bg-cloud" aria-hidden="true" />}>
          <MentorResults searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}

async function MentorResults({ searchParams }: { searchParams: PageProps<"/mentors">["searchParams"] }) {
  const [params, mentors, categories] = await Promise.all([searchParams, getMentors(), getCategories()]);
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const topic = typeof params.topic === "string" ? params.topic : "";
  const q = query.toLowerCase();
  const results = mentors.filter(
    (m) =>
      (!topic || m.categorySlugs.includes(topic)) &&
      (!q || [m.name, m.title, m.intro, m.qualifications, ...m.expertise].some((s) => s.toLowerCase().includes(q))),
  );

  return (
    <>
      <FilterBar action="/mentors" query={query} topic={topic} categories={categories} placeholder="Search by name or expertise" />
      <p className="mt-6 text-sm text-ink-muted" aria-live="polite">
        {mentors.length === 0
          ? "No mentors are listed yet."
          : `${results.length} ${results.length === 1 ? "mentor" : "mentors"}${query || topic ? " found" : ""}`}
      </p>
      {results.length ? (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((mentor) => (
            <li key={mentor.id}>
              <MentorCard mentor={mentor} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 max-w-xl rounded-2xl bg-cloud p-6 text-ink-soft">
          {mentors.length === 0
            ? "Our team is approving the first mentors. You can still ask a question; we'll match it as soon as they join."
            : "No mentors match that search. Try another word or all topics."}
        </p>
      )}
    </>
  );
}
