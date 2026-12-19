import type { Metadata } from "next";
import { Suspense } from "react";
import { getViewer } from "@/lib/auth";
import { safeNext } from "@/lib/supabase/env";
import { AuthCard, AuthCardSkeleton } from "@/components/auth/auth-card";
import { LogInForm } from "@/components/auth/auth-forms";
import { SignedInCard } from "@/components/auth/signed-in-card";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginContent({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? safeNext(params.next, "") : "";
  const viewer = await getViewer();
  if (viewer) return <SignedInCard viewer={viewer} />;

  return (
    <AuthCard title="Log in" intro="Welcome back. Pick up where you left off.">
      <LogInForm next={next} linkError={params.error === "link"} />
    </AuthCard>
  );
}
