import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type Role = Database["public"]["Enums"]["user_role"];

export interface Viewer {
  id: string;
  email: string;
  displayName: string;
  handle: string | null;
  /** The role in the database: the one that counts. */
  role: Role;
  /** The `user_role` claim the custom access token hook put in this session's token. */
  tokenRole: Role | null;
  onboarded: boolean;
}

export const ADMIN_ROLES: Role[] = ["admin", "super_admin"];

/** Where each role lands after logging in. */
export function roleHome(role: Role | null | undefined): string {
  if (role && ADMIN_ROLES.includes(role)) return "/admin";
  if (role === "mentor") return "/mentor";
  return "/dashboard";
}

/**
 * The signed-in person, or null. Reads the verified token, then the profile through RLS.
 * Call it only inside a <Suspense> boundary: it reads cookies.
 */
export async function getViewer(): Promise<Viewer | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, handle, role, onboarded_at")
    .eq("id", claims.sub)
    .maybeSingle();
  if (!profile) return null;

  return {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : "",
    displayName: profile.display_name,
    handle: profile.handle,
    role: profile.role,
    tokenRole: typeof claims.user_role === "string" ? (claims.user_role as Role) : null,
    onboarded: profile.onboarded_at !== null,
  };
}

/**
 * Gate for the dashboards. Signed-out visitors go to log in; a signed-in person without
 * the role goes to their own dashboard. The database role decides, so a role removed a
 * minute ago is already enforced even if the token still carries it.
 */
export async function requireRole(allowed: Role[] | "any", path: string): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect(`/login?next=${encodeURIComponent(path)}`);
  if (allowed !== "any" && !allowed.includes(viewer.role)) redirect(roleHome(viewer.role));
  return viewer;
}
