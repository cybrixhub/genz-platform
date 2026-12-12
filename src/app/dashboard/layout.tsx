import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { memberPages } from "@/config/dashboard";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s · Dashboard | Ask GenZ" }, robots: { index: false } };

/**
 * Member dashboard. Role required: any signed-in user.
 * With accounts (milestone M2): verify the session here and redirect to /login if absent.
 */
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <DashboardShell label="My dashboard" pages={memberPages}>
      {children}
    </DashboardShell>
  );
}
