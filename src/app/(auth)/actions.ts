"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { safeNext, siteUrl } from "@/lib/supabase/env";
import { roleHome } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { applicationFromForm, applicationRow, mentorApplicationSchema } from "@/lib/validation/mentor-application";

export interface FormState {
  error?: string;
  fieldErrors?: Record<string, string>;
  /** Set after sign-up when Supabase sent a confirmation email. */
  sentTo?: string;
  /** Set after a mentor sign-up: whether the application was filed. */
  application?: "filed" | "failed";
  /** What was typed, so the form keeps it after an error. Never includes passwords. */
  values?: Record<string, string>;
}

/** The first problem with each field. */
const fieldErrors = (error: z.ZodError): Record<string, string> => {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) errors[String(issue.path[0])] ??= issue.message;
  return errors;
};

/** Typed values to send back with an error, minus anything secret. */
const kept = (formData: FormData): Record<string, string> => ({
  ...(Object.fromEntries(
    [...formData.entries()].filter(([key, value]) => typeof value === "string" && key !== "password" && !key.startsWith("$")),
  ) as Record<string, string>),
  categoryIds: formData.getAll("categoryIds").map(String).join(","),
});

const password = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(72, "Use at most 72 characters.")
  .regex(/[a-z]/i, "Include at least one letter.")
  .regex(/\d/, "Include at least one number.");

const signUpSchema = z.object({
  displayName: z.string().trim().min(1, "Tell us what to call you.").max(60, "Keep it under 60 characters."),
  email: z.email("Enter a valid email address."),
  password,
});

/**
 * Everyone signs up as a member: the database gives every new account the member role
 * and nothing here can change that. "Apply as a mentor" also files a pending application,
 * which only a super admin can approve.
 */
export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const asMentor = formData.get("accountType") === "mentor";
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  const application = asMentor ? mentorApplicationSchema.safeParse(applicationFromForm(formData)) : null;
  if (!parsed.success || (application && !application.success)) {
    return {
      fieldErrors: {
        ...(application && !application.success ? fieldErrors(application.error) : {}),
        ...(parsed.success ? {} : fieldErrors(parsed.error)),
      },
      values: kept(formData),
    };
  }

  // Filing an application before the email is confirmed needs the server-only secret key.
  const admin = asMentor ? createAdminClient() : null;
  if (asMentor && !admin) {
    return { error: "Mentor applications are closed right now. Sign up as a member, or try again later.", values: kept(formData) };
  }

  const next = asMentor ? "/dashboard" : safeNext(formData.get("next"), "/dashboard");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.displayName },
      emailRedirectTo: `${siteUrl()}/auth/confirm?next=${encodeURIComponent(`/welcome?next=${next}`)}`,
    },
  });

  if (error) return { error: authMessage(error), values: kept(formData) };

  let filed: FormState["application"];
  if (admin && application?.success) {
    // An address that already has an account comes back as a user with no identities.
    const userId = data.user && data.user.identities?.length ? data.user.id : null;
    const insert = userId
      ? await admin.from("mentor_applications").insert({ applicant_id: userId, ...applicationRow(application.data) })
      : null;
    filed = insert && !insert.error ? "filed" : "failed";
    if (insert?.error) console.error("Mentor application at sign-up failed:", insert.error.message);
  }

  // Email confirmation switched off: the person is signed in already.
  if (data.session) redirect(`/welcome?next=${encodeURIComponent(next)}`);
  return { sentTo: parsed.data.email, application: filed };
}

const logInSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export async function logIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = logInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values: kept(formData) };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: authMessage(error), values: kept(formData) };

  // With no page to return to, each role lands on its own dashboard.
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, onboarded_at")
    .eq("id", data.user.id)
    .maybeSingle();
  const home = roleHome(profile?.role);
  const next = safeNext(formData.get("next"), home);
  if (profile?.role === "member" && !profile.onboarded_at) redirect(`/welcome?next=${encodeURIComponent(next)}`);
  redirect(next);
}

export async function logOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

// Built per request: the current year must not be read while the page is prerendered.
const onboardingSchema = (currentYear: number) =>
  z.object({
    handle: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9_]{3,24}$/, "3 to 24 characters: letters, numbers and underscores."),
    birthYear: z.coerce
      .number({ error: "Enter the year you were born." })
      .int("Enter the year you were born.")
      .min(1900, "Enter the year you were born.")
      .max(currentYear, "Enter the year you were born."),
  });

export async function completeOnboarding(_prev: FormState, formData: FormData): Promise<FormState> {
  const currentYear = new Date().getFullYear();
  const parsed = onboardingSchema(currentYear).safeParse({
    handle: formData.get("handle"),
    birthYear: formData.get("birthYear"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values: kept(formData) };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims.sub;
  if (!userId) redirect("/login?next=/welcome");

  // Age is checked by the database too (16+); this gives a friendlier message first.
  if (currentYear - parsed.data.birthYear < 16) {
    return { fieldErrors: { birthYear: "Ask GenZ is for people aged 16 and over." }, values: kept(formData) };
  }

  const age = await supabase
    .from("account_private")
    // Only birth_year is writable by clients; user_id defaults to auth.uid() and RLS checks ownership.
    .upsert({ birth_year: parsed.data.birthYear }, { onConflict: "user_id" });
  if (age.error) return { error: age.error.message, values: kept(formData) };

  const interestSlugs = formData.getAll("interests").filter((value): value is string => typeof value === "string");
  if (interestSlugs.length > 0) {
    const { data: picked } = await supabase.from("categories").select("id").in("slug", interestSlugs);
    await supabase.from("user_interests").delete().eq("user_id", userId);
    if (picked?.length) {
      await supabase.from("user_interests").insert(picked.map((category) => ({ category_id: category.id })));
    }
  }

  const profile = await supabase
    .from("profiles")
    .update({ handle: parsed.data.handle, onboarded_at: new Date().toISOString() })
    .eq("id", userId);
  if (profile.error) {
    if (profile.error.code === "23505") return { fieldErrors: { handle: "That handle is taken. Try another." }, values: kept(formData) };
    return { error: profile.error.message, values: kept(formData) };
  }

  redirect(safeNext(formData.get("next"), "/dashboard"));
}

/** Supabase's auth errors, in plain words. Matched on the stable error code first. */
function authMessage(error: { message: string; code?: string }): string {
  if (error.code === "email_address_invalid") {
    return "We can't send a confirmation email to this address. Use a real inbox you can open.";
  }
  if (error.code === "over_email_send_rate_limit") {
    return "We've sent too many confirmation emails for now. Try again in an hour.";
  }
  const message = error.message;
  const text = message.toLowerCase();
  if (text.includes("invalid login credentials")) return "That email and password don't match. Try again.";
  if (text.includes("email not confirmed")) return "Confirm your email first. Check your inbox for the link we sent.";
  if (text.includes("already registered")) return "An account with this email exists. Log in instead.";
  if (text.includes("rate limit") || text.includes("too many")) return "Too many tries. Wait a minute and try again.";
  if (text.includes("password")) return message;
  return "Something went wrong on our side. Try again in a moment.";
}

const resetRequestSchema = z.object({ email: z.email("Enter a valid email address.") });

/** Sends a password reset link. Says the same thing whether or not the account exists. */
export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetRequestSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values: kept(formData) };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl()}/auth/confirm?next=${encodeURIComponent("/reset-password")}`,
  });
  if (error && (error.code === "over_email_send_rate_limit" || error.status === 429)) {
    return { error: authMessage(error), values: kept(formData) };
  }
  return { sentTo: parsed.data.email };
}

const newPasswordSchema = z
  .object({ password, confirm: z.string() })
  .refine((value) => value.password === value.confirm, { message: "The passwords don't match.", path: ["confirm"] });

/** Sets a new password for the person signed in by the reset link. */
export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = newPasswordSchema.safeParse({ password: formData.get("password"), confirm: formData.get("confirm") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims.sub) return { error: "This reset link has expired. Ask for a new one." };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    if (error.code === "same_password") return { fieldErrors: { password: "Choose a password you haven't used here before." } };
    if (error.code === "weak_password") return { fieldErrors: { password: error.message } };
    return { error: authMessage(error) };
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.claims.sub).maybeSingle();
  redirect(roleHome(profile?.role));
}
