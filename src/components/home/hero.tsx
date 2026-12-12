import type { CSSProperties } from "react";
import { BadgeCheck, EyeOff, Play, ShieldCheck, Video } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Avatar } from "@/components/ui/avatar";
import { Chip, Sticker } from "@/components/ui/chip";

const tilt = (deg: number, delay: number) =>
  ({ "--tilt": `${deg}deg`, rotate: `${deg}deg`, animationDelay: `${delay}ms` }) as CSSProperties;

/** Hero: oversized headline + a sticker collage of the ask → mentor → video loop. */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="bg-grid relative overflow-hidden">
      <Container className="grid items-center gap-14 pb-20 pt-12 sm:pt-16 lg:grid-cols-[1.15fr_1fr] lg:gap-8 lg:pb-28 lg:pt-20">
        <div>
          <Sticker tone="amber" tilt={-4}>
            No question is too deep
          </Sticker>

          <h1
            id="hero-title"
            className="mt-8 text-[clamp(2.6rem,7.4vw,6.25rem)] font-black leading-[0.92] tracking-[-0.055em] text-ink"
          >
            Your Questions Deserve{" "}
            <span className="chunky mt-3 inline-block -rotate-2 rounded-[1.25rem] bg-violet px-4 pb-3 pt-1.5 text-paper">
              Better Answers.
            </span>
          </h1>

          <p className="mt-8 max-w-xl text-lg font-medium leading-relaxed text-ink-soft sm:text-xl">
            Ask what you can&apos;t ask anywhere else: about faith, ideologies, society, psychology and life. Choose a
            mentor, and get a real video answer.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:gap-4">
            <ButtonLink href="/questions/ask" size="lg">
              Ask a Question
            </ButtonLink>
            <ButtonLink href="/topics" size="lg" variant="paper">
              Explore Topics
            </ButtonLink>
          </div>

          <ul className="mt-9 flex flex-wrap gap-2.5 text-sm font-bold">
            <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3 py-1">
              <EyeOff className="size-4" strokeWidth={2.75} aria-hidden="true" /> Ask anonymously
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3 py-1">
              <ShieldCheck className="size-4" strokeWidth={2.75} aria-hidden="true" /> Verified mentors
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3 py-1">
              <Video className="size-4" strokeWidth={2.75} aria-hidden="true" /> Video answers
            </li>
          </ul>
        </div>

        <HeroCollage />
      </Container>
    </section>
  );
}

function HeroCollage() {
  return (
    <figure className="relative mx-auto w-full max-w-[32rem] lg:mr-0">
      <figcaption className="sr-only">
        Example: an anonymous question about the existence of God is accepted by a mentor and answered with a
        published video.
      </figcaption>

      <div aria-hidden="true" className="relative grid gap-5 pb-4">
        {/* 1. The question */}
        <div className="chunky-lg animate-pop rounded-[1.75rem] bg-paper p-6" style={tilt(-2.5, 0)}>
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-ink-muted">
              <span className="inline-flex size-8 items-center justify-center rounded-full border-2 border-ink bg-cloud">
                <EyeOff className="size-4 text-ink" strokeWidth={2.75} />
              </span>
              Anonymous asked
            </span>
            <Chip tone="violet">Faith</Chip>
          </div>
          <p className="mt-4 font-display text-[1.45rem] font-black leading-[1.08] tracking-[-0.035em] sm:text-[1.65rem]">
            If God exists, why is there so much suffering?
          </p>
          <p className="mt-4 text-xs font-bold text-ink-muted">Question ID AG-10482</p>
        </div>

        {/* 2. Mentor accepts */}
        <div
          className="chunky ml-auto flex w-[88%] animate-pop items-center gap-3 rounded-[1.5rem] bg-amber p-4"
          style={tilt(3, 200)}
        >
          <Avatar name="Usman Farooq" tone="paper" size="md" />
          <div className="min-w-0">
            <p className="flex items-center gap-1 font-display text-base font-extrabold">
              Dr. Usman Farooq
              <BadgeCheck className="size-4 shrink-0" strokeWidth={2.75} />
            </p>
            <p className="text-sm font-semibold">accepted your question</p>
          </div>
        </div>

        {/* 3. Video answer */}
        <div
          className="chunky-lg flex w-[92%] animate-pop items-center gap-4 rounded-[1.75rem] bg-ink p-5 text-paper"
          style={tilt(-1.5, 400)}
        >
          <span className="inline-flex size-16 shrink-0 items-center justify-center rounded-full border-[2.5px] border-paper bg-cyan text-ink">
            <Play className="ml-1 size-7 fill-current" />
          </span>
          <div>
            <p className="font-display text-lg font-extrabold leading-tight">Video answer published</p>
            <p className="mt-1 text-sm font-semibold text-paper/70">12:34 · 18.4k views</p>
          </div>
        </div>

        <span
          className="chunky-sm absolute -right-3 bottom-12 hidden animate-pop rounded-full bg-bubblegum px-3 py-1.5 font-display text-xs font-extrabold sm:inline-flex"
          style={tilt(-8, 600)}
        >
          8 big topics
        </span>
        <span
          className="chunky-sm absolute -top-5 left-8 animate-pop rounded-full bg-cyan px-3 py-1.5 font-display text-xs font-extrabold"
          style={tilt(6, 700)}
        >
          ask anything
        </span>
      </div>
    </figure>
  );
}
