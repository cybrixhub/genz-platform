"use client";

import { useActionState } from "react";
import type { Category } from "@/types";
import { applyAsMentor, type ApplyState } from "@/lib/actions/member";
import { FormAlert } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { MentorApplicationFields } from "./application-fields";

/** Apply (or apply again) from the member dashboard. */
export function MentorApplyForm({ categories, submitLabel = "Send application" }: { categories: Category[]; submitLabel?: string }) {
  const [state, action, pending] = useActionState<ApplyState, FormData>(applyAsMentor, {});
  if (state.ok) {
    return (
      <p role="status" className="rounded-xl bg-teal-tint px-4 py-3 text-[0.9375rem] font-medium">
        Application sent. Its status shows here while it waits for review.
      </p>
    );
  }
  return (
    <form action={action} noValidate className="grid gap-5">
      <FormAlert message={state.error} />
      <MentorApplicationFields categories={categories} values={state.values} errors={state.fieldErrors} />
      <Button type="submit" disabled={pending} className="justify-self-start">
        {pending ? "Sending…" : submitLabel}
      </Button>
    </form>
  );
}
