"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { applicationFromForm, applicationRow, mentorApplicationSchema } from "@/lib/validation/mentor-application";

export type ActionResult = { ok: true } | { ok: false; error: string };

const id = z.uuid();

async function signedIn() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return { supabase, userId: data?.claims?.sub ?? null };
}

/** Save or unsave a published video. RLS only allows saving published ones. */
export async function toggleSavedVideo(videoId: string, save: boolean): Promise<ActionResult> {
  if (!id.safeParse(videoId).success) return { ok: false, error: "That video doesn't exist." };
  const { supabase, userId } = await signedIn();
  if (!userId) return { ok: false, error: "Log in to save videos." };

  const { error } = save
    ? await supabase.from("video_bookmarks").insert({ video_id: videoId })
    : await supabase.from("video_bookmarks").delete().eq("user_id", userId).eq("video_id", videoId);
  if (error && error.code !== "23505") return { ok: false, error: "Couldn't update your saved videos. Try again." };
  refresh();
  return { ok: true };
}

/** Follow or unfollow a listed mentor. */
export async function toggleFollow(mentorId: string, follow: boolean): Promise<ActionResult> {
  if (!id.safeParse(mentorId).success) return { ok: false, error: "That mentor doesn't exist." };
  const { supabase, userId } = await signedIn();
  if (!userId) return { ok: false, error: "Log in to follow mentors." };
  if (userId === mentorId) return { ok: false, error: "You can't follow yourself." };

  const { error } = follow
    ? await supabase.from("mentor_follows").insert({ mentor_id: mentorId })
    : await supabase.from("mentor_follows").delete().eq("user_id", userId).eq("mentor_id", mentorId);
  if (error && error.code !== "23505") return { ok: false, error: "Couldn't update who you follow. Try again." };
  refresh();
  return { ok: true };
}

/** Mark notifications read: all of them, or those about one question (opening its chat). */
export async function markNotificationsRead(questionId?: string): Promise<ActionResult> {
  if (questionId && !id.safeParse(questionId).success) return { ok: false, error: "Unknown question." };
  const { supabase, userId } = await signedIn();
  if (!userId) return { ok: false, error: "Log in again." };

  let query = supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", userId).is("read_at", null);
  if (questionId) query = query.eq("question_id", questionId).eq("kind", "message");
  const { error } = await query;
  if (error) return { ok: false, error: "Couldn't mark notifications as read." };
  refresh();
  return { ok: true };
}

/** The asker closes their own question (the only status an asker may set). */
export async function closeQuestion(questionId: string): Promise<ActionResult> {
  if (!id.safeParse(questionId).success) return { ok: false, error: "Unknown question." };
  const { supabase, userId } = await signedIn();
  if (!userId) return { ok: false, error: "Log in again." };
  const { error, count } = await supabase.from("questions").update({ status: "closed" }, { count: "exact" }).eq("id", questionId);
  if (error) return { ok: false, error: error.message };
  if (!count) return { ok: false, error: "You can only close your own questions." };
  refresh();
  return { ok: true };
}

export interface ApplyState {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
}

/**
 * A signed-in member applies to become a mentor. The database fills in who applied,
 * sets the status to pending and keeps their role as member; RLS allows it only for
 * members who finished setting up their account.
 */
export async function applyAsMentor(_prev: ApplyState, formData: FormData): Promise<ApplyState> {
  const raw = applicationFromForm(formData);
  const values = { ...raw, categoryIds: raw.categoryIds.join(",") };
  const parsed = mentorApplicationSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { fieldErrors, values };
  }
  const { supabase, userId } = await signedIn();
  if (!userId) return { error: "Log in to apply.", values };

  const { error } = await supabase.from("mentor_applications").insert(applicationRow(parsed.data));
  if (error) {
    if (error.code === "23505") return { error: "You already have an application waiting for review.", values };
    if (error.code === "42501") return { error: "Only members who finished setting up their account can apply.", values };
    return { error: "Couldn't send your application. Try again.", values };
  }
  refresh();
  return { ok: true };
}
