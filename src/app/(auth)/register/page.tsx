import type { Metadata } from "next";
import { PhaseNotice } from "@/components/shared/phase-notice";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <PhaseNotice
      phase="Phase 2"
      title="Accounts open soon"
      description="Registration launches with the database and authentication layer. Until then, everything you see is a design preview."
      planned={[
        "Sign up as a learner in under a minute",
        "Pick topics you care about to personalise your feed",
        "Apply to become a mentor, with review by the admin team",
        "Reserve seats for live sessions",
      ]}
    />
  );
}
