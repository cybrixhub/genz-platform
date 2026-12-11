import { MessageCircleQuestion, PlayCircle, UsersRound, type LucideIcon } from "lucide-react";
import { Section } from "@/components/ui/section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

interface Step {
  title: string;
  body: string;
  icon: LucideIcon;
  tone: string;
}

const steps: Step[] = [
  {
    title: "Ask",
    body: "Write the question the way you'd say it to a friend. Add context if you want. No question is too small.",
    icon: MessageCircleQuestion,
    tone: "bg-violet text-white",
  },
  {
    title: "Choose a mentor",
    body: "See who knows the topic, how they answer and how quickly they reply. Then pick the person you trust.",
    icon: UsersRound,
    tone: "bg-midnight text-white",
  },
  {
    title: "Get an answer",
    body: "Your mentor replies in writing or on video. Follow up, save it, and share it so the next person learns too.",
    icon: PlayCircle,
    tone: "bg-cyan text-midnight",
  },
];

export function HowItWorks() {
  return (
    <Section labelledBy="how-title" className="bg-white">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.6fr] lg:gap-20">
        <div>
          <h2 id="how-title" className="text-3xl font-semibold leading-[1.1] text-ink sm:text-[2.75rem]">
            How it works
          </h2>
          <p className="mt-4 max-w-sm text-lg leading-relaxed text-ink-muted">
            Three steps from a question you&apos;ve been sitting on to an answer from someone who has been there.
          </p>
        </div>

        <ol className="grid gap-10 sm:grid-cols-3 sm:gap-8">
          {steps.map((step, index) => (
            <li key={step.title}>
              <Reveal delay={index * 0.08}>
                <div className="flex items-center gap-4">
                  <span className="font-display text-6xl font-semibold leading-none tracking-tighter text-line-strong">
                    {index + 1}
                  </span>
                  <span className={cn("inline-flex size-11 items-center justify-center rounded-2xl", step.tone)}>
                    <step.icon className="size-5" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-6 text-xl font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-muted">{step.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
