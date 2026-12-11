import type { Metadata } from "next";
import { PhaseNotice } from "@/components/shared/phase-notice";

export const metadata: Metadata = { title: "Admin" };

export default function AdminPage() {
  return (
    <PhaseNotice
      phase="Phase 4"
      title="Admin console"
      description="A central place to run the platform safely."
      planned={[
        "Mentor applications, verification and onboarding",
        "Content moderation queue and reports",
        "User and role management (member, mentor, admin)",
        "Topic taxonomy and featured content",
        "Platform analytics and audit log",
      ]}
    />
  );
}
