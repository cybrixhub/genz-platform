import type { Metadata } from "next";
import { PhaseNotice } from "@/components/shared/phase-notice";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <PhaseNotice
      phase="the accounts release"
      title="Accounts open soon"
      description="With an account you can ask questions, track their status, follow mentors and save videos."
      planned={[
        "Ask questions, named or anonymous",
        "Track every question's status",
        "Follow mentors",
        "Save videos and bookmarks",
        "Join live sessions",
        "Answer notifications",
      ]}
    />
  );
}
