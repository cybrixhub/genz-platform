import type { Metadata } from "next";
import { PhaseNotice } from "@/components/shared/phase-notice";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <PhaseNotice
      phase="the accounts release"
      title="Log in isn't live yet"
      description="Sign-in arrives with secure, server-side accounts. This preview doesn't collect any passwords."
      planned={[
        "Email and password sign-in",
        "Password reset",
        "Email verification",
        "Separate mentor login portal",
        "Role-based dashboards",
        "Notification preferences",
      ]}
    />
  );
}
