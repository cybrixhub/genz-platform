import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PhaseNotice } from "@/components/shared/phase-notice";

export const metadata: Metadata = {
  title: "Ask a question",
  robots: { index: false },
};

export default function AskQuestionPage() {
  return (
    <Container className="py-16 sm:py-24">
      <PhaseNotice
        phase="Phase 2"
        title="Asking opens with accounts"
        description="Questions are tied to a signed-in account so mentors can reply and you can follow up. This flow ships together with authentication."
        planned={[
          "Question composer with title, details and topic",
          "Mentor picker filtered by topic, rating and response time",
          "Option to request a written or video answer",
          "Similar questions shown before you post, to avoid duplicates",
        ]}
        backHref="/questions"
        backLabel="Browse questions"
      />
    </Container>
  );
}
