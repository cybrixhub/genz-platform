import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { EyeOff, Play } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Chip } from "@/components/ui/chip";
import { Avatar } from "@/components/ui/avatar";
import { ButtonLink } from "@/components/ui/button";
import { StatusPill } from "@/components/dashboard/status";
import { YouTubeEmbed } from "@/components/shared/youtube-embed";
import { SaveVideoButton } from "@/components/shared/save-video-button";
import { getViewer } from "@/lib/auth";
import { getCategoryMap, getQuestionBySlug } from "@/lib/data";
import { getMemberRelations } from "@/lib/data/member";
import { formatDateTime } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/questions/[slug]">): Promise<Metadata> {
  const question = await getQuestionBySlug((await params).slug);
  return question ? { title: question.title, description: question.excerpt } : { title: "Question not found" };
}

export default function QuestionPage({ params }: PageProps<"/questions/[slug]">) {
  return (
    <Suspense fallback={<Container className="py-10"><div className="h-96 rounded-2xl bg-cloud" aria-hidden="true" /></Container>}>
      <QuestionDetail params={params} />
    </Suspense>
  );
}

async function QuestionDetail({ params }: { params: PageProps<"/questions/[slug]">["params"] }) {
  const { slug } = await params;
  const question = await getQuestionBySlug(slug);
  if (!question) notFound();
  const categories = await getCategoryMap();
  const category = categories[question.categorySlug];

  return (
    <Container className="py-8 sm:py-12">
      <article className="mx-auto max-w-3xl">
        <p className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
          <StatusPill status={question.status} />
          {category ? (
            <Link href={`/questions?topic=${category.slug}`} className="hover:underline">
              {category.name}
            </Link>
          ) : null}
          <span>· {question.subtopic}</span>
          <span>· {question.code}</span>
        </p>
        <h1 className="mt-4 text-[clamp(1.75rem,4.5vw,2.5rem)] font-extrabold leading-tight">{question.title}</h1>
        <p className="mt-3 flex items-center gap-2 text-sm text-ink-muted">
          {question.askedBy ? null : <EyeOff className="size-4" aria-hidden="true" />}
          Asked by {question.askedBy ?? "an anonymous member"}
          {question.askedAt ? <> · {formatDateTime(question.askedAt)}</> : null}
        </p>
        {question.body ? (
          <p className="mt-6 whitespace-pre-line text-lg leading-relaxed text-ink-soft">{question.body}</p>
        ) : null}

        <section aria-labelledby="answers-title" className="mt-10">
          <h2 id="answers-title" className="text-2xl font-bold">
            {question.answers.length ? "Video answer" : "Answer"}
          </h2>
          {question.answers.length ? (
            <ul className="mt-5 grid gap-8">
              {question.answers.map((answer) => (
                <li key={answer.id}>
                  {answer.youtubeId ? (
                    <YouTubeEmbed id={answer.youtubeId} title={answer.title} />
                  ) : (
                    <p className="flex items-center gap-2 rounded-2xl bg-cloud p-6 text-ink-soft">
                      <Play className="size-5" aria-hidden="true" />
                      This video isn&apos;t available to play here.
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="text-xl font-semibold leading-snug">{answer.title}</h3>
                      <p className="mt-2 flex items-center gap-2 text-sm">
                        <Avatar name={answer.mentorName} tone={answer.tone} size="xs" />
                        {answer.mentorSlug ? (
                          <Link href={`/mentors/${answer.mentorSlug}`} className="font-semibold hover:underline">
                            {answer.mentorName}
                          </Link>
                        ) : (
                          <span className="font-semibold">{answer.mentorName}</span>
                        )}
                        {answer.publishedAt ? <span className="text-ink-muted">· {formatDateTime(answer.publishedAt)}</span> : null}
                      </p>
                    </div>
                    <Suspense fallback={null}>
                      <Save videoId={answer.id} returnTo={`/questions/${question.slug}`} />
                    </Suspense>
                  </div>
                  {answer.description ? (
                    <p className="mt-4 whitespace-pre-line leading-relaxed text-ink-soft">{answer.description}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4 rounded-2xl bg-cloud p-6">
              <p className="text-ink-soft">
                {question.mentorName
                  ? `${question.mentorName} is working on a video answer.`
                  : "Our team is finding the right mentor for this question."}
              </p>
              <Chip tone="violet" className="mt-3">
                Not answered yet
              </Chip>
            </div>
          )}
        </section>

        <div className="mt-12 rounded-2xl bg-brand-soft p-6">
          <p className="font-semibold">Have a question like this?</p>
          <ButtonLink href="/questions/ask" className="mt-4">
            Ask a Question
          </ButtonLink>
        </div>
      </article>
    </Container>
  );
}

async function Save({ videoId, returnTo }: { videoId: string; returnTo: string }) {
  const viewer = await getViewer();
  const saved = viewer ? (await getMemberRelations(viewer.id)).savedVideoIds.has(videoId) : false;
  return <SaveVideoButton videoId={videoId} saved={saved} signedIn={Boolean(viewer)} returnTo={returnTo} />;
}
