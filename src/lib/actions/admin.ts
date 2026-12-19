"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { TAGS } from "@/lib/data/public";
import type { ActionResult } from "./member";

/**
 * Admin actions. Each one runs as the signed-in admin, so the database checks the
 * role again (RLS and the workflow triggers) whatever this code does.
 */
async function adminClient() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const role = data?.claims?.user_role;
  if (role !== "admin" && role !== "super_admin") return null;
  return supabase;
}

const denied: ActionResult = { ok: false, error: "Only admins can do this. Log in with an admin account." };
const uuid = z.uuid();

function done(...tags: string[]): ActionResult {
  for (const tag of tags) updateTag(tag);
  refresh();
  return { ok: true };
}

const assignSchema = z.object({
  questionId: uuid,
  mentorId: uuid,
  dueAt: z
    .string()
    .optional()
    .transform((v) => (v ? new Date(`${v}T23:59:00Z`).toISOString() : null)),
  note: z.string().trim().max(500, "Keep the note under 500 characters.").optional(),
});

/** Assign a question to a mentor. The database moves it to "assigned" and tells the mentor. */
export async function assignMentor(input: z.input<typeof assignSchema>): Promise<ActionResult> {
  const parsed = assignSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the assignment." };
  const supabase = await adminClient();
  if (!supabase) return denied;

  const { error } = await supabase.from("question_assignments").insert({
    question_id: parsed.data.questionId,
    mentor_id: parsed.data.mentorId,
    due_at: parsed.data.dueAt,
    admin_note: parsed.data.note || null,
  });
  if (error) {
    if (error.code === "23505") return { ok: false, error: "That mentor is already assigned to this question." };
    return { ok: false, error: error.message };
  }
  return done(TAGS.questions);
}

export async function cancelAssignment(assignmentId: string): Promise<ActionResult> {
  if (!uuid.safeParse(assignmentId).success) return { ok: false, error: "Unknown assignment." };
  const supabase = await adminClient();
  if (!supabase) return denied;
  const { error } = await supabase.from("question_assignments").update({ status: "cancelled" }).eq("id", assignmentId);
  if (error) return { ok: false, error: error.message };
  return done(TAGS.questions);
}

const questionSchema = z.object({
  questionId: uuid,
  status: z.enum(["under_review", "closed"]).optional(),
  priority: z.enum(["normal", "urgent"]).optional(),
  isPublic: z.boolean().optional(),
});

/** Review steps an admin sets directly. Later statuses come from assignments and videos. */
export async function updateQuestion(input: z.input<typeof questionSchema>): Promise<ActionResult> {
  const parsed = questionSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the question update." };
  const supabase = await adminClient();
  if (!supabase) return denied;

  const { questionId, status, priority, isPublic } = parsed.data;
  const { error } = await supabase
    .from("questions")
    .update({
      ...(status ? { status } : {}),
      ...(priority ? { priority } : {}),
      ...(isPublic !== undefined ? { is_public: isPublic } : {}),
    })
    .eq("id", questionId);
  if (error) return { ok: false, error: error.message };
  return done(TAGS.questions);
}

const reviewSchema = z.object({
  videoId: uuid,
  status: z.enum(["under_review", "approved", "rejected", "published"]),
  note: z.string().trim().max(1000, "Keep feedback under 1,000 characters.").optional(),
});

/**
 * Move a video answer through review: submitted → under review → approved → published,
 * or back to the mentor with feedback. Publishing makes the question and video public.
 */
export async function reviewVideo(input: z.input<typeof reviewSchema>): Promise<ActionResult> {
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the review." };
  if (parsed.data.status === "rejected" && !parsed.data.note) {
    return { ok: false, error: "Tell the mentor what to change." };
  }
  const supabase = await adminClient();
  if (!supabase) return denied;

  const { error } = await supabase
    .from("video_answers")
    .update({
      status: parsed.data.status,
      ...(parsed.data.status === "rejected" ? { review_note: parsed.data.note } : {}),
    })
    .eq("id", parsed.data.videoId);
  if (error) return { ok: false, error: error.message };
  return done(TAGS.videos, TAGS.questions, TAGS.mentors);
}

/** Mentor applications and mentor (de)activation are super admin decisions; the database checks again. */
async function superAdminClient() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims?.user_role === "super_admin" ? supabase : null;
}

const superOnly: ActionResult = { ok: false, error: "Only a super admin can do this." };

export async function reviewApplication(applicationId: string, approve: boolean, note?: string): Promise<ActionResult> {
  if (!uuid.safeParse(applicationId).success) return { ok: false, error: "Unknown application." };
  const trimmed = note?.trim() ?? "";
  if (trimmed.length > 1000) return { ok: false, error: "Keep the note under 1,000 characters." };
  if (!approve && !trimmed) return { ok: false, error: "Tell the applicant why, so they can apply again." };
  const supabase = await superAdminClient();
  if (!supabase) return superOnly;
  const { error } = await supabase.rpc("review_mentor_application", {
    application_id: applicationId,
    approve,
    note: trimmed || undefined,
  });
  if (error) return { ok: false, error: error.message };
  return done(TAGS.mentors);
}

/** Pause or restore a mentor. Nothing is deleted; a paused mentor uses the member dashboard. */
export async function setMentorActive(mentorId: string, active: boolean): Promise<ActionResult> {
  if (!uuid.safeParse(mentorId).success) return { ok: false, error: "Unknown mentor." };
  const supabase = await superAdminClient();
  if (!supabase) return superOnly;
  const { error } = await supabase.rpc("set_mentor_active", { mentor: mentorId, active });
  if (error) return { ok: false, error: error.message };
  return done(TAGS.mentors, TAGS.videos);
}

export async function setMentorListing(mentorId: string, changes: { verified?: boolean; listed?: boolean }): Promise<ActionResult> {
  if (!uuid.safeParse(mentorId).success) return { ok: false, error: "Unknown mentor." };
  const supabase = await adminClient();
  if (!supabase) return denied;
  const { error } = await supabase
    .from("mentor_profiles")
    .update({
      ...(changes.verified !== undefined ? { verified: changes.verified } : {}),
      ...(changes.listed !== undefined ? { is_listed: changes.listed } : {}),
    })
    .eq("profile_id", mentorId);
  if (error) return { ok: false, error: error.message };
  return done(TAGS.mentors);
}

const blockSchema = z.object({
  id: uuid,
  title: z.string().trim().min(1, "Add a title.").max(160),
  body: z.string().trim().max(2000),
  ctaLabel: z.string().trim().max(40).optional(),
  ctaHref: z
    .string()
    .trim()
    .max(200)
    .refine((v) => !v || v.startsWith("/") || v.startsWith("https://"), "Links start with / or https://")
    .optional(),
  isPublished: z.boolean(),
});

export async function updateSiteBlock(input: z.input<typeof blockSchema>): Promise<ActionResult> {
  const parsed = blockSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the text." };
  const supabase = await adminClient();
  if (!supabase) return denied;
  const b = parsed.data;
  const { error } = await supabase
    .from("site_blocks")
    .update({
      title: b.title,
      body: b.body,
      cta_label: b.ctaLabel || null,
      cta_href: b.ctaHref || null,
      is_published: b.isPublished,
    })
    .eq("id", b.id);
  if (error) return { ok: false, error: error.message };
  return done(TAGS.content);
}

export async function resolveReport(reportId: string, status: "dismissed" | "actioned"): Promise<ActionResult> {
  if (!uuid.safeParse(reportId).success) return { ok: false, error: "Unknown report." };
  const supabase = await adminClient();
  if (!supabase) return denied;
  const { error } = await supabase.from("reports").update({ status }).eq("id", reportId);
  if (error) return { ok: false, error: error.message };
  return done();
}

const categorySchema = z.object({
  id: uuid,
  name: z.string().trim().min(2, "Add a name.").max(60),
  shortName: z.string().trim().min(2, "Add a short name.").max(24),
  description: z.string().trim().max(300, "Keep the description under 300 characters."),
});

/** Topic names and descriptions. The eight categories themselves are fixed. */
export async function updateCategory(input: z.input<typeof categorySchema>): Promise<ActionResult> {
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the topic." };
  const supabase = await adminClient();
  if (!supabase) return denied;
  const c = parsed.data;
  const { error } = await supabase
    .from("categories")
    .update({ name: c.name, short_name: c.shortName, description: c.description })
    .eq("id", c.id);
  if (error) return { ok: false, error: error.message };
  return done(TAGS.categories);
}

/** Show or hide a discussion, live session or testimonial on the public site. */
export async function setContentPublished(
  table: "discussions" | "live_sessions" | "testimonials",
  id: string,
  published: boolean,
): Promise<ActionResult> {
  if (!uuid.safeParse(id).success || !["discussions", "live_sessions", "testimonials"].includes(table)) {
    return { ok: false, error: "Unknown item." };
  }
  const supabase = await adminClient();
  if (!supabase) return denied;
  const { error } = await supabase.from(table).update({ is_published: published }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  return done(TAGS.content);
}
