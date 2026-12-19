import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { AccountBox, DashboardSkeleton, RoleGate } from "@/components/dashboard/role-gate";
import { ADMIN_ROLES } from "@/lib/auth";
import { adminPages } from "@/config/dashboard";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin | Ask GenZ" }, robots: { index: false, follow: false } };

/**
 * Admin dashboard. Role required: "admin" or "super_admin" (moderators get a
 * reduced view later). Checked in proxy.ts from the token and in RoleGate from the database.
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <DashboardShell label="Admin" pages={adminPages}
      account={
        <Suspense fallback={null}>
          <AccountBox />
        </Suspense>
      }
    >
      <Suspense fallback={<DashboardSkeleton />}>
        <RoleGate allowed={ADMIN_ROLES} path="/admin">
          {children}
        </RoleGate>
      </Suspense>
    </DashboardShell>
  );
}
