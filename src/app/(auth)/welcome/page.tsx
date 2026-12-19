import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { safeNext } from "@/lib/supabase/env";
import { getCategories } from "@/lib/data";
import { AuthCard, AuthCardSkeleton } from "@/components/auth/auth-card";
import { OnboardingForm } from "@/components/auth/onboarding-form";

export const metadata: Metadata = { title: "Set up your account" };

export default function WelcomePage({ searchParams }: PageProps<"/welcome">) {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <WelcomeContent searchParams={searchParams} />
    </Suspense>
  );
}

async function WelcomeContent({ searchParams }: { searchParams: PageProps<"/welcome">["searchParams"] }) {
  const params = await searchParams;
  const next = safeNext(params.next, "/dashboard");
  const viewer = await getViewer();
  if (!viewer) redirect(`/login?next=${encodeURIComponent(`/welcome?next=${next}`)}`);
  if (viewer.onboarded) redirect(next);

  const categories = await getCategories();
  return (
    <AuthCard title="One last step" intro="Pick a handle and confirm your age. Then you can ask.">
      <OnboardingForm
        next={next}
        topics={categories.map((category) => ({ slug: category.slug, name: category.shortName }))}
      />
    </AuthCard>
  );
}
