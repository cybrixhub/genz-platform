"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { TAGS } from "@/lib/data/public";
import { youtubeId, youtubeWatchUrl } from "@/lib/youtube";
import type { TablesInsert } from "@/types/database";
import type { ActionResult } from "./member";

/**
 * Mentor actions. RLS and the workflow triggers only let a mentor touch their own
 * assignments and videos; these checks just give clearer messages first.
 */
async function mentorClient() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims?.user_role !== "mentor") return null;
  return { supabase, userId: data.claims.sub };
}

const denied: ActionResult = { ok: false, error: "Only mentors can do this. Log in with your mentor account." };
const uuid = z.uuid();

export async function respondToAssignment(assignmentId: string, accept: boolean, reason?: string): Promise<ActionResult> {
  if (!uuid.safeParse(assignmentId).success) return { ok: false, error: "Unknown assignment." };
  if (!accept && (reason?.trim().length ?? 0) > 500) return { ok: false, error: "Keep the reason under 500 characters." };
  const ctx = await mentorClient();
  if (!ctx) return denied;

  const { error, count } = await ctx.supabase
    .from("question_assignments")
    .update(
      { status: accept ? "accepted" : "declined", ...(accept ? {} : { decline_reason: reason?.trim() || null }) },
      { count: "exact" },
    )
    .eq("id", assignmentId)
    .eq("mentor_id", ctx.userId);
  if (error) return { ok: false, error: error.message };
  if (!count) return { ok: false, error: "This assignment isn't yours or was cancelled." };
  refresh();
  return { ok: true };
}

const videoSchema = z.object({
  questionId: uuid,
  videoId: uuid.optional(),
  title: z.string().trim().min(5, "Give the video a title (at least 5 characters).").max(120),
  description: z.string().trim().max(2000, "Keep the description under 2,000 characters.").default(""),
  url: z
    .string()
    .trim()
    .refine((v) => youtubeId(v) !== null, "Paste a YouTube link, like https://youtu.be/… or https://www.youtube.com/watch?v=…"),
  submit: z.boolean().default(false),
});

/**
 * Save a YouTube answer as a draft, or save and send it for review. The link is
 * validated and stored in its canonical form; the video ID is never trusted raw.
 */
export async function saveVideoAnswer(input: z.input<typeof videoSchema>): Promise<ActionResult> {
  const parsed = videoSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the video details." };
  const ctx = await mentorClient();
  if (!ctx) return denied;
  const v = parsed.data;
  const url = youtubeWatchUrl(youtubeId(v.url)!);

  let videoId = v.videoId;
  if (videoId) {
    const { error } = await ctx.supabase
      .from("video_answers")
      .update({ title: v.title, description: v.description, video_url: url })
      .eq("id", videoId)
      .eq("mentor_id", ctx.userId);
    if (error) return { ok: false, error: error.message };
  } else {
    const { data, error } = await ctx.supabase
      .from("video_answers")
      .insert({ question_id: v.questionId, title: v.title, description: v.description, video_url: url } as TablesInsert<"video_answers">)
      .select("id")
      .single();
    if (error) return { ok: false, error: error.message };
    videoId = data.id;
  }

  if (v.submit) {
    const { error } = await ctx.supabase.from("video_answers").update({ status: "submitted" }).eq("id", videoId);
    if (error) return { ok: false, error: error.message };
  }
  refresh();
  return { ok: true };
}

/** A video that came back with feedback goes back to draft so it can be edited. */
export async function reopenVideo(videoId: string): Promise<ActionResult> {
  if (!uuid.safeParse(videoId).success) return { ok: false, error: "Unknown video." };
  const ctx = await mentorClient();
  if (!ctx) return denied;
  const { error } = await ctx.supabase.from("video_answers").update({ status: "draft" }).eq("id", videoId).eq("mentor_id", ctx.userId);
  if (error) return { ok: false, error: error.message };
  refresh();
  return { ok: true };
}

const profileSchema = z.object({
  displayName: z.string().trim().min(2, "Add your name.").max(60),
  intro: z.string().trim().max(300, "Keep the intro under 300 characters."),
  qualifications: z.string().trim().max(300, "Keep qualifications under 300 characters."),
  expertise: z.array(z.string().trim().min(1).max(40)).max(8, "Up to eight areas of expertise."),
  bio: z.string().trim().max(280, "Keep your bio under 280 characters."),
  avatarUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || v.startsWith("https://"), "Profile picture links start with https://"),
});

/** The parts of the public profile a mentor manages. Title and verification stay with admins. */
export async function updateMentorProfile(input: z.input<typeof profileSchema>): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check your profile." };
  const ctx = await mentorClient();
  if (!ctx) return denied;
  const p = parsed.data;

  const [profile, mentor] = await Promise.all([
    ctx.supabase
      .from("profiles")
      .update({ display_name: p.displayName, bio: p.bio, avatar_url: p.avatarUrl || null })
      .eq("id", ctx.userId),
    ctx.supabase
      .from("mentor_profiles")
      .update({ intro: p.intro, qualifications: p.qualifications, expertise: p.expertise })
      .eq("profile_id", ctx.userId),
  ]);
  if (profile.error) return { ok: false, error: profile.error.message };
  if (mentor.error) return { ok: false, error: mentor.error.message };
  updateTag(TAGS.mentors);
  refresh();
  return { ok: true };
}
