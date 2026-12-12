import { Compass, MessageCircleQuestion, PlayCircle, UserRoundCheck, type LucideIcon } from "lucide-react";
import type { Tone } from "@/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { Reveal } from "@/components/motion/reveal";
import { toneSolid } from "@/lib/tones";
import { cn } from "@/lib/utils";

const steps: { title: string; body: string; icon: LucideIcon; tone: Tone }[] = [
  {
    title: "Ask your question",
    body: "Write it the way you'd say it. Keep your name or go anonymous.",
    icon: MessageCircleQuestion,
    tone: "violet",
  },
  {
    title: "Select a relevant topic",
    body: "Pick from eight topic areas so the right people see it.",
    icon: Compass,
    tone: "amber",
  },
  {
    title: "Choose a mentor",
    body: "Pick someone you trust, or let us assign the best mentor for you.",
    icon: UserRoundCheck,
    tone: "bubblegum",
  },
  {
    title: "Receive a video response",
    body: "Your mentor records a real answer. We review it, publish it, and tell you.",
    icon: PlayCircle,
    tone: "cyan",
  },
];

export function HowItWorks() {
  return (
    <Section labelledBy="how-title" className="border-b-[3px] border-ink bg-paper">
      <SectionHeading
        id="how-title"
        title="How it works"
        description="From the question in your head to a video answer from someone who knows the subject."
      />
      <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.title}>
            <Reveal delay={index * 0.07} className="h-full">
              <div className={cn("chunky flex h-full flex-col rounded-[1.75rem] p-6", toneSolid[step.tone])}>
                <div className="flex items-start justify-between">
                  <span className="font-display text-7xl font-black leading-[0.8] tracking-[-0.06em]">{index + 1}</span>
                  <span className="inline-flex size-12 items-center justify-center rounded-2xl border-[2.5px] border-ink bg-paper text-ink">
                    <step.icon className="size-6" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-8 text-xl font-extrabold leading-tight tracking-[-0.03em]">{step.title}</h3>
                <p className="mt-2 text-[0.9375rem] font-medium leading-snug opacity-90">{step.body}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
