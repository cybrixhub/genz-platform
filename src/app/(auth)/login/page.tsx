import type { Metadata } from "next";
import { PhaseNotice } from "@/components/shared/phase-notice";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <PhaseNotice
      phase="Phase 2"
      title="Log in isn't live yet"
      description="Sign-in will use Supabase Auth with secure, server-side sessions. Nothing on this preview collects credentials."
      planned={[
        "Email magic link and password sign-in",
        "Google and Apple sign-in",
        "Role-aware redirect to the member, mentor or admin area",
        "Password reset and email verification",
      ]}
    />
  );
}
