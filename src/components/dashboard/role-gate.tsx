import type { ReactNode } from "react";
import { LogOut } from "lucide-react";
import { getViewer, requireRole, type Role } from "@/lib/auth";
import { logOut } from "@/app/(auth)/actions";
import { LiveUpdates } from "./live-updates";

/**
 * Renders a dashboard only for the roles allowed in it, and keeps it live: new
 * notifications (messages, assignments, status changes) refresh the page.
 * Place inside <Suspense>: it reads the session.
 */
export async function RoleGate({ allowed, path, children }: { allowed: Role[] | "any"; path: string; children: ReactNode }) {
  const viewer = await requireRole(allowed, path);
  return (
    <>
      <LiveUpdates userId={viewer.id} />
      {children}
    </>
  );
}

/** Who is signed in, with a way out. */
export async function AccountBox() {
  const viewer = await getViewer();
  if (!viewer) return null;
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl bg-cloud p-3">
      <div className="min-w-0 text-sm leading-tight">
        <p className="truncate font-semibold">{viewer.displayName || viewer.handle || "Your account"}</p>
        <p className="truncate text-xs text-ink-muted">{viewer.email}</p>
      </div>
      <form action={logOut}>
        <button
          type="submit"
          aria-label="Log out"
          title="Log out"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full hover:bg-paper"
        >
          <LogOut className="size-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}

export function DashboardSkeleton() {
  return <div className="h-96 rounded-2xl bg-cloud" aria-hidden="true" />;
}
