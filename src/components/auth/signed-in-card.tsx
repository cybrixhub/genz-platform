import { roleHome, type Viewer } from "@/lib/auth";
import { logOut } from "@/app/(auth)/actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { AuthCard } from "./auth-card";

/** Shown on /login and /register to someone who is already signed in. */
export function SignedInCard({ viewer }: { viewer: Viewer }) {
  return (
    <AuthCard
      title={`Hi, ${viewer.displayName || "there"}`}
      intro={
        <>
          You&apos;re logged in as <strong className="text-ink">{viewer.email}</strong>.
        </>
      }
    >
      <div className="mt-7 grid gap-3">
        <ButtonLink href={viewer.onboarded || viewer.role !== "member" ? roleHome(viewer.role) : "/welcome"} size="lg">
          {viewer.onboarded || viewer.role !== "member" ? "Open my dashboard" : "Finish setting up"}
        </ButtonLink>
        <form action={logOut}>
          <Button type="submit" variant="paper" size="lg" className="w-full">
            Log out
          </Button>
        </form>
      </div>
    </AuthCard>
  );
}
