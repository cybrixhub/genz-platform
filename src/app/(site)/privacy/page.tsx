import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { Container } from "@/components/ui/container";
import { Sticker } from "@/components/ui/chip";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Ask GenZ treats your questions and personal data.",
};

const commitments = [
  {
    title: "Anonymous means anonymous",
    body: "If you ask anonymously, your name is never shown publicly with that question.",
  },
  {
    title: "Private until reviewed",
    body: "A new question is visible only to you and our team until it has been reviewed. Your private details never appear with it.",
  },
  {
    title: "Mentors see only their own assignments",
    body: "A mentor can never open another mentor's questions, answers or account information.",
  },
  {
    title: "You can leave",
    body: "You can request deletion of your account and personal data at any time.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHeader
        title="Privacy Policy"
        description="These are the commitments the platform is being built around. The full, legally reviewed policy will be published here before accounts open."
        sticker={
          <Sticker tone="amber" tilt={-3}>
            Draft
          </Sticker>
        }
      />
      <Container className="py-14 sm:py-20">
        <ul className="grid gap-6 md:grid-cols-2">
          {commitments.map((item) => (
            <li key={item.title} className="chunky rounded-[1.75rem] bg-paper p-7">
              <h2 className="text-2xl font-black tracking-[-0.04em]">{item.title}</h2>
              <p className="mt-3 text-lg leading-relaxed text-ink-soft">{item.body}</p>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
