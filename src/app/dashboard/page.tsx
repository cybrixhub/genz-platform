import type { Metadata } from "next";
import { PhaseNotice } from "@/components/shared/phase-notice";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <PhaseNotice
      phase="Phase 3"
      title="Your dashboard"
      description="A personal space for everything you've asked, saved and joined."
      planned={[
        "Your questions and their answer status",
        "Saved answers and video answers",
        "Followed topics and mentors",
        "Upcoming live sessions you've reserved",
        "Notification and privacy settings",
      ]}
    />
  );
}
