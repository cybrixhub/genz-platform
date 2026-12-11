import type { Metadata } from "next";
import { MinimalShell } from "@/components/layout/minimal-shell";

export const metadata: Metadata = { robots: { index: false } };

/**
 * Mentor portal. Role required: "mentor".
 * Each mentor sees only their own data, enforced by Supabase RLS, not just the UI.
 */
export default function MentorLayout({ children }: { children: React.ReactNode }) {
  return <MinimalShell label="Mentor portal">{children}</MinimalShell>;
}
