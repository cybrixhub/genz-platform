"use client";

import { useActionState } from "react";
import { completeOnboarding, type FormState } from "@/app/(auth)/actions";
import { Field, FormAlert } from "@/components/forms/field";
import { Button } from "@/components/ui/button";

const initial: FormState = {};

export function OnboardingForm({ next, topics }: { next: string; topics: { slug: string; name: string }[] }) {
  const [state, action, pending] = useActionState(completeOnboarding, initial);
  return (
    <form action={action} noValidate className="mt-7 grid gap-5">
      <input type="hidden" name="next" value={next} />
      <FormAlert message={state.error} />
      <Field
        label="Handle"
        name="handle"
        defaultValue={state.values?.handle}
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={24}
        required
        hint="Your public username: 3 to 24 letters, numbers or underscores."
        error={state.fieldErrors?.handle}
      />
      <Field
        label="Year you were born"
        name="birthYear"
        defaultValue={state.values?.birthYear}
        inputMode="numeric"
        maxLength={4}
        placeholder="2006"
        required
        hint="Ask GenZ is for ages 16 and over. Your age is never shown."
        error={state.fieldErrors?.birthYear}
      />
      <fieldset>
        <legend className="text-[0.9375rem] font-semibold">Topics you care about (optional)</legend>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {topics.map((topic) => (
            <label
              key={topic.slug}
              className="cursor-pointer rounded-full border-2 border-line-strong px-3.5 py-1.5 text-sm font-medium has-checked:border-ink has-checked:bg-brand-soft has-focus-visible:outline-2 has-focus-visible:outline-brand"
            >
              <input type="checkbox" name="interests" value={topic.slug} className="sr-only" />
              {topic.name}
            </label>
          ))}
        </div>
      </fieldset>
      <Button type="submit" size="lg" disabled={pending} className="mt-1 w-full">
        {pending ? "Saving…" : "Continue"}
      </Button>
    </form>
  );
}
