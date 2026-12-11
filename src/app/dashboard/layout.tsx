import type { Metadata } from "next";
import { MinimalShell } from "@/components/layout/minimal-shell";

export const metadata: Metadata = { robots: { index: false } };

/**
 * Member area. Role required: "member" (any signed-in user).
 * Phase 3: verify the session here with Supabase, redirect to /login if absent.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <MinimalShell label="Your dashboard">{children}</MinimalShell>;
}
