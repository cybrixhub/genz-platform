"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

type QuestionInsert = Database["public"]["Tables"]["questions"]["Insert"];

export interface AskState {
  error?: string;
  fieldErrors?: Record<string, string>;
  /** The Question ID (AG-…) once the question is saved. */
  code?: string;
  /** What was typed, so the form keeps it after an error. */
  values?: Record<string, string>;
}

const askSchema = z.object({
  title: z
    .string()
    .trim()
    .min(15, "Write at least 15 characters so mentors know what you mean.")
    .max(150, "Keep the question under 150 characters. Add the rest in the details."),
  body: z.string().trim().max(5000, "Keep the details under 5,000 characters."),
  categoryId: z.uuid("Pick a topic."),
  subcategoryId: z.uuid("Pick a subtopic."),
  mentorId: z.union([z.literal(""), z.uuid()]),
  anonymous: z.boolean(),
});

export async function askQuestion(_prev: AskState, formData: FormData): Promise<AskState> {
  const values = Object.fromEntries(
    [...formData.entries()].filter(([key, value]) => typeof value === "string" && !key.startsWith("$")),
  ) as Record<string, string>;
  const parsed = askSchema.safeParse({
    title: formData.get("title") ?? "",
    body: formData.get("body") ?? "",
    categoryId: formData.get("categoryId") ?? "",
    subcategoryId: formData.get("subcategoryId") ?? "",
    mentorId: formData.get("mentorId") ?? "",
    anonymous: formData.get("anonymous") === "on",
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { fieldErrors, values };
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims.sub) redirect("/login?next=/questions/ask");

  // RLS checks the asker is signed in and set up; triggers set the Question ID, status and rate limit.
  const { data, error } = await supabase
    .from("questions")
    .insert({
      title: parsed.data.title,
      body: parsed.data.body,
      category_id: parsed.data.categoryId,
      subcategory_id: parsed.data.subcategoryId,
      preferred_mentor_id: parsed.data.mentorId || null,
      is_anonymous: parsed.data.anonymous,
      // code and slug are filled in by a database trigger.
    } as QuestionInsert)
    .select("code")
    .single();

  if (error) {
    if (error.code === "42501") redirect("/welcome?next=/questions/ask");
    if (error.code === "P0001" || error.code === "23514") return { error: error.message, values };
    if (error.code === "23503") return { error: "That topic or mentor is no longer available. Pick another.", values };
    return { error: "We couldn't save your question. Try again in a moment.", values };
  }

  return { code: data.code };
}
