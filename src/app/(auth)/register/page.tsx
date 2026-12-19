import type { Metadata } from "next";
import { Suspense } from "react";
import { getViewer } from "@/lib/auth";
import { getCategories } from "@/lib/data";
import { safeNext } from "@/lib/supabase/env";
import { AuthCard, AuthCardSkeleton } from "@/components/auth/auth-card";
import { SignUpForm } from "@/components/auth/auth-forms";
import { SignedInCard } from "@/components/auth/signed-in-card";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <RegisterContent searchParams={searchParams} />
    </Suspense>
  );
}

async function RegisterContent({ searchParams }: { searchParams: PageProps<"/register">["searchParams"] }) {
  const params = await searchParams;
  const [viewer, categories] = await Promise.all([getViewer(), getCategories()]);
  if (viewer) return <SignedInCard viewer={viewer} />;

  return (
    <AuthCard title="Create your account" intro="Ask questions, follow their progress and get video answers from mentors.">
      <SignUpForm next={safeNext(params.next, "/dashboard")} categories={categories} />
    </AuthCard>
  );
}
