"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { logIn, requestPasswordReset, signUp, updatePassword, type FormState } from "@/app/(auth)/actions";
import { Field, FormAlert } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { MentorApplicationFields } from "@/components/mentor/application-fields";
import type { Category } from "@/types";
import { cn } from "@/lib/utils";

const initial: FormState = {};

export function LogInForm({ next, linkError }: { next: string; linkError?: boolean }) {
  const [state, action, pending] = useActionState(logIn, initial);
  return (
    <form action={action} noValidate className="mt-7 grid gap-5">
      <input type="hidden" name="next" value={next} />
      <FormAlert
        message={state.error ?? (linkError ? "That link has expired or was already used. Log in, or sign up again." : undefined)}
      />
      <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} error={state.fieldErrors?.email} />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={state.fieldErrors?.password}
      />
      <Link href="/forgot-password" className="-mt-2 justify-self-end text-sm font-semibold text-brand underline-offset-4 hover:underline">
        Forgot password?
      </Link>
      <Button type="submit" size="lg" disabled={pending} className="mt-1 w-full">
        {pending ? "Logging in…" : "Log in"}
      </Button>
      <p className="text-center text-[0.9375rem] text-ink-soft">
        New here?{" "}
        <Link href={`/register?next=${encodeURIComponent(next)}`} className="font-semibold text-brand underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

const ACCOUNT_TYPES = [
  { value: "member", label: "Member", body: "Ask questions and get video answers." },
  { value: "mentor", label: "Apply as a mentor", body: "Answer questions on camera. Our team reviews every application." },
] as const;

export function SignUpForm({ next, categories }: { next: string; categories: Category[] }) {
  const [state, action, pending] = useActionState(signUp, initial);
  const [type, setType] = useState<"member" | "mentor">(state.values?.accountType === "mentor" ? "mentor" : "member");

  if (state.sentTo) {
    return (
      <div className="mt-7 rounded-2xl bg-teal-tint p-5" role="status">
        <MailCheck className="size-7" aria-hidden="true" />
        <p className="mt-3 text-lg font-semibold">Check your email</p>
        <p className="mt-1 text-[0.9375rem] leading-relaxed text-ink-soft">
          We sent a link to <strong className="text-ink">{state.sentTo}</strong>. Open it to confirm your account, then
          you can ask your question.
        </p>
        {state.application === "filed" ? (
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">
            Your mentor application is in. You&apos;ll use the member dashboard until a super admin reviews it; its
            status shows there.
          </p>
        ) : null}
        {state.application === "failed" ? (
          <p className="mt-3 rounded-xl bg-paper px-3 py-2 text-[0.9375rem] font-medium text-ink">
            We couldn&apos;t file your mentor application. After confirming your email, log in and apply from your
            dashboard. If this email already had an account, log in and apply from there.
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <form action={action} noValidate className="mt-7 grid gap-5">
      <input type="hidden" name="next" value={next} />
      <FormAlert message={state.error} />
      <fieldset>
        <legend className="text-[0.9375rem] font-semibold">Account type</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {ACCOUNT_TYPES.map((t) => (
            <label
              key={t.value}
              className={cn(
                "cursor-pointer rounded-2xl border-2 p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand has-[:focus-visible]:ring-offset-2",
                type === t.value ? "border-ink bg-cloud" : "border-line-strong hover:border-ink",
              )}
            >
              <input
                type="radio"
                name="accountType"
                value={t.value}
                checked={type === t.value}
                onChange={() => setType(t.value)}
                className="sr-only"
              />
              <span className="flex items-center gap-2 font-semibold">
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-4 place-items-center rounded-full border-2",
                    type === t.value ? "border-ink" : "border-line-strong",
                  )}
                >
                  {type === t.value ? <span className="size-2 rounded-full bg-ink" /> : null}
                </span>
                {t.label}
              </span>
              <span className="mt-1 block text-sm leading-snug text-ink-soft">{t.body}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field
        label={type === "mentor" ? "Full name" : "Your name"}
        name="displayName"
        defaultValue={state.values?.displayName}
        autoComplete={type === "mentor" ? "name" : "nickname"}
        maxLength={60}
        required
        hint={
          type === "mentor"
            ? "Shown on your mentor profile if you're approved."
            : "Shown on questions you ask with your name. You can still ask anonymously."
        }
        error={state.fieldErrors?.displayName}
      />
      <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} error={state.fieldErrors?.email} />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        hint="At least 8 characters, with a letter and a number."
        error={state.fieldErrors?.password}
      />
      {type === "mentor" ? (
        <div className="border-t border-line pt-5">
          <p className="text-lg font-semibold">Your mentor application</p>
          <p className="mt-1 text-sm text-ink-soft">
            Your account starts as a member. A super admin reviews this and, if approved, you get the mentor portal and a
            public profile.
          </p>
          <div className="mt-5">
            <MentorApplicationFields categories={categories} values={state.values} errors={state.fieldErrors} />
          </div>
        </div>
      ) : null}
      <Button type="submit" size="lg" disabled={pending} className="mt-1 w-full">
        {pending ? "Creating account…" : type === "mentor" ? "Create account and apply" : "Create account"}
      </Button>
      <p className="text-center text-[0.9375rem] text-ink-soft">
        Have an account?{" "}
        <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-semibold text-brand underline-offset-4 hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, initial);

  if (state.sentTo) {
    return (
      <div className="mt-7 rounded-2xl bg-teal-tint p-5" role="status">
        <MailCheck className="size-7" aria-hidden="true" />
        <p className="mt-3 text-lg font-semibold">Check your email</p>
        <p className="mt-1 text-[0.9375rem] leading-relaxed text-ink-soft">
          If <strong className="text-ink">{state.sentTo}</strong> has an account, a reset link is on its way. It works
          once and expires after an hour.
        </p>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="mt-7 grid gap-5">
      <FormAlert message={state.error} />
      <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} error={state.fieldErrors?.email} />
      <Button type="submit" size="lg" disabled={pending} className="mt-1 w-full">
        {pending ? "Sending…" : "Send reset link"}
      </Button>
      <p className="text-center text-[0.9375rem] text-ink-soft">
        Remembered it?{" "}
        <Link href="/login" className="font-semibold text-brand underline-offset-4 hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, initial);
  return (
    <form action={action} noValidate className="mt-7 grid gap-5">
      <FormAlert message={state.error} />
      <Field
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        hint="At least 8 characters, with a letter and a number."
        error={state.fieldErrors?.password}
      />
      <Field
        label="Type it again"
        name="confirm"
        type="password"
        autoComplete="new-password"
        required
        error={state.fieldErrors?.confirm}
      />
      <Button type="submit" size="lg" disabled={pending} className="mt-1 w-full">
        {pending ? "Saving…" : "Save new password"}
      </Button>
    </form>
  );
}
