import type { Metadata } from "next";
import { MinimalShell } from "@/components/layout/minimal-shell";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/**
 * Admin console. Role required: "admin".
 * Phase 4: server-side role check here + RLS policies on every admin table.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <MinimalShell label="Admin">{children}</MinimalShell>;
}
