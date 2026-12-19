import type { Metadata } from "next";
import { Suspense } from "react";
import { getViewer } from "@/lib/auth";
import { AuthCard, AuthCardSkeleton } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/auth-forms";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Choose a new password" };

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <ResetContent />
    </Suspense>
  );
}

/** Reached from the reset email, which signs the person in through /auth/confirm. */
async function ResetContent() {
  const viewer = await getViewer();
  if (!viewer) {
    return (
      <AuthCard title="This link has expired" intro="Reset links work once and expire after an hour. Ask for a new one.">
        <ButtonLink href="/forgot-password" size="lg" className="mt-7 w-full">
          Send a new link
        </ButtonLink>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="Choose a new password" intro={`For ${viewer.email}.`}>
      <ResetPasswordForm />
    </AuthCard>
  );
}
