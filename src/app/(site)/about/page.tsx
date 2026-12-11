import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About",
  description: siteConfig.description,
};

const principles = [
  {
    title: "Questions are welcome",
    body: "There are no silly questions here. Curiosity is the point, and asking well is a skill we help people build.",
  },
  {
    title: "Answers come from experience",
    body: "Mentors are reviewed, named and accountable. You choose who answers you, based on what they know.",
  },
  {
    title: "Depth over noise",
    body: "No infinite feeds or rage-bait. We rank by helpfulness, and we design for thinking, not scrolling.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader title={`About ${siteConfig.name}`} description={siteConfig.tagline} />
      <Container className="grid gap-12 py-14 sm:py-20 lg:grid-cols-[1fr_1.2fr]">
        <p className="max-w-xl text-xl leading-relaxed text-ink">
          {siteConfig.name} is a knowledge and mentorship platform for students and young adults. It&apos;s a place to
          ask the questions that school, search engines and group chats don&apos;t answer well, and to get a thoughtful
          reply from someone who has been there.
        </p>
        <ul className="grid gap-4">
          {principles.map((principle) => (
            <li key={principle.title} className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
              <h2 className="text-xl font-semibold text-ink">{principle.title}</h2>
              <p className="mt-2 leading-relaxed text-ink-muted">{principle.body}</p>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
