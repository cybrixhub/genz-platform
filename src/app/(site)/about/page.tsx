import type { Metadata } from "next";
import { MessageCircleQuestion, PlayCircle, UsersRound } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Container } from "@/components/ui/container";
import { Sticker } from "@/components/ui/chip";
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
    tone: "bg-violet text-paper",
  },
  {
    title: "Watch & learn",
    body: "A searchable library of video answers on faith, ideology, society, psychology and life.",
    icon: PlayCircle,
    tone: "bg-cyan text-ink",
  },
  {
    title: "Discuss & discover",
    body: "Moderated discussions where people disagree respectfully and explore different perspectives.",
    icon: UsersRound,
    tone: "bg-amber text-ink",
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
        sticker={
          <Sticker tone="bubblegum" tilt={-3}>
            About {siteConfig.name}
          </Sticker>
        }
      />
      <Container className="py-14 sm:py-20">
        <ul className="grid gap-6 md:grid-cols-3">
          {pillars.map((pillar) => (
            <li key={pillar.title} className={`chunky rounded-[1.75rem] p-7 ${pillar.tone}`}>
              <pillar.icon className="size-9" strokeWidth={2.5} aria-hidden="true" />
              <h2 className="mt-6 text-2xl font-black tracking-[-0.04em]">{pillar.title}</h2>
              <p className="mt-2 font-medium leading-relaxed opacity-90">{pillar.body}</p>
            </li>
          ))}
        </ul>

        <section aria-labelledby="principles-title" className="chunky-lg mt-14 rounded-[2rem] bg-paper p-7 sm:p-10">
          <h2 id="principles-title" className="text-3xl font-black tracking-[-0.045em] sm:text-4xl">
            How we keep it honest
          </h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {principles.map((principle) => (
              <li key={principle} className="rounded-2xl border-2 border-ink bg-cloud p-4 font-semibold leading-snug">
                {principle}
              </li>
            ))}
          </ul>
          <p className="mt-8 max-w-3xl text-ink-soft">
            For mental health, medical and legal questions, our mentors explain what they can and point you to qualified
            professionals when you need one.
          </p>
        </section>
      </Container>
    </>
  );
}
