import type { Metadata } from "next";
import { MinimalShell } from "@/components/layout/minimal-shell";

export const metadata: Metadata = { robots: { index: false } };

/** Auth route group: /login, /register. Supabase Auth plugs in here (Phase 2). */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <MinimalShell>{children}</MinimalShell>;
}
