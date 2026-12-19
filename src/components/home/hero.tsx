import { BadgeCheck, CheckCheck, EyeOff, Play } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Avatar } from "@/components/ui/avatar";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="bg-grid border-b-2 border-ink bg-paper">
      <Container className="grid items-center gap-12 py-10 sm:py-16 lg:grid-cols-[1.4fr_1fr] lg:gap-12 lg:py-20">
        <div>
          <h1
            id="hero-title"
            className="text-[clamp(2.25rem,6.2vw,3.5rem)] font-extrabold leading-[1.02] tracking-[-0.055em] xl:text-[3.9rem]"
          >
            Your questions deserve{" "}
            <span className="pop-lg mt-2 inline-block -rotate-2 rounded-[1.1rem] bg-brand px-3.5 pb-2 pt-1 text-paper">
              better answers.
            </span>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink-soft">
            Ask about faith, society, psychology or life, the way you&apos;d text a friend. A mentor who knows the
            subject answers on video.
          </p>
          <div className="mt-7 grid gap-3 sm:flex">
            <ButtonLink href="/questions/ask" size="lg">
              Ask a Question
            </ButtonLink>
            <ButtonLink href="/topics" size="lg" variant="paper">
              Explore Topics
            </ButtonLink>
          </div>
          <p className="mt-5 flex items-center gap-2 text-sm text-ink-muted">
            <EyeOff className="size-4 shrink-0" aria-hidden="true" />
            Ask anonymously and your name is never shown.
          </p>
        </div>
        <HeroChat />
      </Container>
    </section>
  );
}

/**
 * The product in one picture: a question, a mentor's reply, a video answer.
 * Messages arrive one by one on large screens; on phones the chat sits below
 * the fold, so it is simply there.
 */
function HeroChat() {
  const step = (ms: number) => ({ animationDelay: `${ms}ms` });
  return (
    <figure className="relative mx-auto w-full max-w-[27rem] lg:mr-2">
      <figcaption className="sr-only">
        Example chat: someone anonymously asks why there is suffering if God exists. A mentor replies
        and sends a twelve-minute video answer.
      </figcaption>
      <span
        aria-hidden="true"
        className="pop absolute -left-3 -top-4 z-10 -rotate-6 rounded-full bg-amber px-3.5 py-1.5 text-sm font-semibold sm:-left-6"
      >
        No question is too deep
      </span>
      <div aria-hidden="true" className="pop-lg overflow-hidden rounded-[1.75rem] bg-wall">
        <div className="flex items-center gap-3 border-b-2 border-ink bg-ink px-4 py-3 pt-5 text-paper">
          <Avatar name="Mentor" tone="violet" />
          <div className="min-w-0">
            <p className="flex items-center gap-1 font-semibold leading-tight">
              Your mentor
              <BadgeCheck className="size-4 shrink-0" />
            </p>
            <p className="text-sm text-paper/80">Verified by Ask GenZ</p>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 px-3.5 py-5 text-[0.9375rem] leading-snug sm:px-4">
          <p className="mb-1 self-center rounded-lg bg-paper/80 px-3 py-1 text-xs text-ink-muted">
            You&apos;re asking anonymously
          </p>
          <div className="bubble-out max-w-[82%] self-end px-3.5 py-2.5">
            If God exists, why is there so much suffering in the world?
            <Stamp time="21:04" read />
          </div>
          <div className="bubble-in max-w-[82%] lg:animate-message self-start px-3.5 py-2.5" style={step(400)}>
            You&apos;re allowed to ask that. People have for thousands of years. Let me answer it properly.
            <Stamp time="21:16" />
          </div>
          <div className="bubble-in w-[82%] lg:animate-message self-start p-1.5" style={step(800)}>
            <div className="flex aspect-video flex-col justify-between rounded-[0.8rem] bg-indigo-deep p-3 text-paper">
              <span className="self-end text-xs">12:34</span>
              <span className="inline-flex size-12 items-center justify-center self-center rounded-full bg-paper/20">
                <Play className="ml-0.5 size-5 fill-current" />
              </span>
              <span className="text-sm font-semibold">If God exists, why suffering?</span>
            </div>
            <div className="flow-root px-2 pb-1 pt-1.5">
              Your video answer
              <Stamp time="18:30" />
            </div>
          </div>
          <div className="bubble-out max-w-[82%] lg:animate-message self-end px-3.5 py-2.5" style={step(1200)}>
            Nobody ever explained it like this. Thank you
            <Stamp time="18:52" read />
          </div>
        </div>
      </div>
    </figure>
  );
}

function Stamp({ time, read = false }: { time: string; read?: boolean }) {
  return (
    <span className="float-right ml-3 mt-1.5 inline-flex items-center gap-1 text-[0.6875rem] leading-none text-ink-muted">
      {time}
      {read ? <CheckCheck className="size-4 text-tick" /> : null}
    </span>
  );
}
