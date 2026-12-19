"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { TablesInsert } from "@/types/database";
import type { ActionResult } from "./member";

const schema = z.object({
  questionId: z.uuid(),
  body: z.string().trim().min(1, "Write a message first.").max(2000, "Keep messages under 2,000 characters."),
  audience: z.enum(["everyone", "staff"]).default("everyone"),
});

/**
 * Post a message in a question's thread. The database decides who may post
 * (the asker, an assigned mentor or an admin), sets the sender, hides anonymous
 * askers' identity and refuses staff-only notes from askers.
 */
export async function sendMessage(input: { questionId: string; body: string; audience?: "everyone" | "staff" }): Promise<ActionResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check your message." };

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims) return { ok: false, error: "Your session ended. Log in again to send messages." };

  const { error } = await supabase.from("question_messages").insert({
    question_id: parsed.data.questionId,
    body: parsed.data.body,
    audience: parsed.data.audience,
  } as TablesInsert<"question_messages">); // sender_kind and sender come from the database
  if (error) {
    if (error.code === "42501") return { ok: false, error: "You can't post in this conversation." };
    return { ok: false, error: error.message || "Couldn't send the message. Try again." };
  }
  refresh();
  return { ok: true };
}
