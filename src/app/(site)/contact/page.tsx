import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PhaseNotice } from "@/components/shared/phase-notice";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the Ask GenZ team.",
};

export default function ContactPage() {
  return (
    <Container className="flex justify-center py-8 sm:py-14">
      <PhaseNotice
        phase="the accounts release"
        title="Contact us"
        description="The contact form goes live with the backend, so messages reach a real inbox and nothing gets lost."
        planned={[
          "General questions",
          "Become a mentor",
          "Partnerships",
          "Report a problem",
          "Privacy requests",
          "Account deletion requests",
        ]}
      />
    </Container>
  );
}
