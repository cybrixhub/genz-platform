import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { HeroVisual } from "./hero-visual";
import type { Topic } from "@/types";

export function Hero({ popularTopics }: { popularTopics: Topic[] }) {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      {/* Background: dot field + one soft wash, masked to fade out */}
      <div
        aria-hidden="true"
        className="bg-dots pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_70%_30%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 size-[44rem] rounded-full bg-[radial-gradient(closest-side,rgb(101_88_245/0.14),rgb(53_182_201/0.08),transparent)]"
      />

      <Container className="relative grid items-center gap-14 pb-20 pt-14 sm:pt-20 lg:grid-cols-[1.08fr_1fr] lg:gap-10 lg:pb-28 lg:pt-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-medium text-ink-muted ring-1 ring-line">
            <span className="size-2 rounded-full bg-cyan" aria-hidden="true" />
            Mentorship for students and young adults
          </p>

          <h1
            id="hero-title"
            className="mt-7 text-[clamp(2.75rem,7vw,5.5rem)] font-semibold leading-[0.96] tracking-[-0.045em] text-ink"
          >
            Your questions deserve better answers.
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-muted sm:text-xl">
            Ask anything about study, careers, money or life. Pick a mentor who has been there, and get a thoughtful
            answer, often on video.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/questions/ask" size="lg">
              Ask a question
            </ButtonLink>
            <ButtonLink href="/mentors" size="lg" variant="secondary">
              Browse mentors
            </ButtonLink>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm text-ink-subtle">People are asking about</span>
            {popularTopics.map((topic) => (
              <Link
                key={topic.id}
                href={`/topics#${topic.slug}`}
                className="rounded-full bg-white/70 px-3 py-1.5 text-sm font-medium text-ink ring-1 ring-line transition-colors hover:bg-white hover:ring-violet/40"
              >
                {topic.name}
              </Link>
            ))}
          </div>
        </div>

        <HeroVisual />
      </Container>
    </section>
  );
}
