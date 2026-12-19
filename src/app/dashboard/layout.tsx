import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { AccountBox, DashboardSkeleton, RoleGate } from "@/components/dashboard/role-gate";
import { memberPages } from "@/config/dashboard";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s · Dashboard | Ask GenZ" }, robots: { index: false } };

/**
 * Member dashboard. Role required: any signed-in user.
 * Signed-out visitors are sent to /login (proxy first, then RoleGate against the database).
 */
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <DashboardShell label="My dashboard" pages={memberPages}
      account={
        <Suspense fallback={null}>
          <AccountBox />
        </Suspense>
      }
    >
      <Suspense fallback={<DashboardSkeleton />}>
        <RoleGate allowed={"any"} path="/dashboard">
          {children}
        </RoleGate>
      </Suspense>
    </DashboardShell>
  );
}
