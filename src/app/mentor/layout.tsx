import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { mentorPages } from "@/config/dashboard";

export const metadata: Metadata = { title: { default: "Mentor portal", template: "%s · Mentor portal | Ask GenZ" }, robots: { index: false } };

/**
 * Mentor portal. Role required: "mentor".
 * Each mentor sees only their own assignments and videos. Supabase RLS enforces
 * that, not just this UI (see supabase/tests).
 */
export default function MentorLayout({ children }: LayoutProps<"/mentor">) {
  return (
    <DashboardShell label="Mentor portal" pages={mentorPages}>
      {children}
    </DashboardShell>
  );
}
