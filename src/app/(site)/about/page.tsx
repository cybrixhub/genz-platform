import type { Metadata } from "next";
import { Check, MessageCircleQuestion, PlayCircle, UsersRound } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About",
  description: siteConfig.description,
};

const pillars = [
  {
    title: "Ask & answer",
    body: "Ask the questions you can't ask anywhere else, and get answers from mentors who know the subject.",
    icon: MessageCircleQuestion,
  },
  {
    title: "Watch & learn",
    body: "A searchable library of video answers on faith, ideology, society, psychology and life.",
    icon: PlayCircle,
  },
  {
    title: "Discuss & discover",
    body: "Moderated discussions where people disagree respectfully and explore different perspectives.",
    icon: UsersRound,
  },
];

const principles = [
  "No genuine question is ignored.",
  "Respectful disagreement. No harassment, hate speech or personal attacks.",
  "Facts, opinions and interpretations are clearly separated.",
  "Mentors have verifiable credentials or clearly stated experience.",
  "No mentor speaks for the platform's official position.",
  "Sensitive questions are handled with care and privacy.",
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="Ask Freely. Think Deeply. Learn Better."
        description="Young people today face real confusion about religion, ideologies, culture, society, psychology and the modern world. Ask GenZ is where those questions get thoughtful answers."
      />
      <Container className="py-8 sm:py-14">
        <ul className="grid gap-x-10 gap-y-7 md:grid-cols-3">
          {pillars.map((pillar) => (
            <li key={pillar.title}>
              <pillar.icon className="size-7 text-brand" aria-hidden="true" />
              <h2 className="mt-3 text-xl font-bold">{pillar.title}</h2>
              <p className="mt-1.5 leading-relaxed text-ink-soft">{pillar.body}</p>
            </li>
          ))}
        </ul>

        <section aria-labelledby="principles-title" className="card mt-10 rounded-2xl bg-paper p-5 sm:mt-14 sm:p-8">
          <h2 id="principles-title" className="text-2xl font-bold">
            How we keep it honest
          </h2>
          <ul className="mt-5 grid gap-x-10 gap-y-4 sm:grid-cols-2">
            {principles.map((principle) => (
              <li key={principle} className="flex gap-2.5 leading-snug">
                <Check className="size-5 shrink-0 text-brand" aria-hidden="true" />
                {principle}
              </li>
            ))}
          </ul>
          <p className="mt-7 max-w-3xl border-t border-line pt-5 text-ink-muted">
            For mental health, medical and legal questions, our mentors explain what they can and point you to qualified
            professionals when you need one.
          </p>
        </section>
      </Container>
    </>
  );
}
