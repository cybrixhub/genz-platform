import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PhaseNotice } from "@/components/shared/phase-notice";

export const metadata: Metadata = {
  title: "Ask a Question",
  robots: { index: false },
};

export default function AskQuestionPage() {
  return (
    <Container className="bg-grid flex justify-center py-14 sm:py-20">
      <PhaseNotice
        phase="the accounts release"
        title="Asking opens with accounts"
        description="Questions are linked to your account so you can track their status and get notified when your answer is published. This form ships with sign-up."
        planned={[
          "Question title and details",
          "Category and subcategory",
          "Preferred mentor (optional)",
          "Ask anonymously",
          "Optional attachment",
          "Your unique Question ID",
          "Similar answered questions first",
          "Status tracking and alerts",
        ]}
        backHref="/questions"
        backLabel="Browse questions"
      />
    </Container>
  );
}
