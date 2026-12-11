import type { Metadata } from "next";
import { PhaseNotice } from "@/components/shared/phase-notice";

export const metadata: Metadata = { title: "Mentor portal" };

export default function MentorPortalPage() {
  return (
    <PhaseNotice
      phase="Phase 3"
      title="Mentor portal"
      description="Each mentor gets a private workspace to manage questions, answers and their public profile."
      planned={[
        "Inbox of questions addressed to you, with priority and deadlines",
        "Answer editor with written and video replies",
        "Video upload with captions and thumbnails",
        "Live session scheduling",
        "Profile, availability and impact stats",
      ]}
    />
  );
}
