import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { adminPages } from "@/config/dashboard";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin | Ask GenZ" }, robots: { index: false, follow: false } };

/**
 * Admin dashboard. Role required: "admin" or "super_admin" (moderators get a
 * reduced view later). Server-side role check goes here with accounts (M2).
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <DashboardShell label="Admin" pages={adminPages}>
      {children}
    </DashboardShell>
  );
}
