/**
 * Question threads. Which threads and messages come back is decided by Row Level
 * Security: askers get their own questions without staff notes, mentors only the
 * questions assigned to them, admins everything. Anonymous askers arrive with no name.
 */
import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Viewer } from "@/lib/auth";
import type { AssignmentStatus, ConversationThread, ConversationViewer, Tone } from "@/types";

export function conversationViewer(viewer: Viewer, area: "dashboard" | "mentor" | "admin"): ConversationViewer {
  return area === "admin" ? "admin" : area === "mentor" ? "mentor" : "asker";
}

function fail(what: string, error: { message: string }): never {
  throw new Error(`Couldn't load ${what}: ${error.message}`);
}

/** The question IDs this person has a thread for, newest first. */
async function threadQuestionIds(viewer: Viewer, kind: ConversationViewer): Promise<string[]> {
  const supabase = await createClient();
  if (kind === "asker") {
    const { data, error } = await supabase.from("my_questions").select("id").order("created_at", { ascending: false });
    if (error) fail("your questions", error);
    return data.map((q) => q.id!).filter(Boolean);
  }
  if (kind === "mentor") {
    const { data, error } = await supabase
      .from("question_assignments")
      .select("question_id")
      .eq("mentor_id", viewer.id)
      .in("status", ["pending", "accepted", "completed"])
      .order("created_at", { ascending: false });
    if (error) fail("your assignments", error);
    return data.map((a) => a.question_id);
  }
  // Admins: every question that has a conversation, plus everything still in the workflow.
  const [threads, open] = await Promise.all([
    supabase.from("message_threads").select("question_id").order("last_message_at", { ascending: false }).limit(100),
    supabase
      .from("questions")
      .select("id")
      .not("status", "in", "(published,closed)")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);
  if (threads.error) fail("conversations", threads.error);
  if (open.error) fail("questions", open.error);
  return [...new Set([...threads.data.map((t) => t.question_id!), ...open.data.map((q) => q.id)])].filter(Boolean);
}

export async function getConversations(viewer: Viewer, kind: ConversationViewer): Promise<ConversationThread[]> {
  const ids = await threadQuestionIds(viewer, kind);
  if (!ids.length) return [];
  const supabase = await createClient();

  const [questions, feed, messages, assignments, unread] = await Promise.all([
    supabase.from("questions").select("id, code, title, status, priority, is_anonymous, created_at").in("id", ids),
    supabase.from("question_feed").select("id, category_slug, asked_by, mentor_name").in("id", ids),
    supabase
      .from("question_messages")
      .select("id, question_id, sender_kind, public_sender_id, audience, body, created_at, profiles!question_messages_public_sender_id_fkey(display_name)")
      .in("question_id", ids)
      .order("created_at"),
    kind === "asker"
      ? Promise.resolve({ data: [], error: null })
      : supabase
          .from("question_assignments")
          .select("question_id, status, mentor_profiles(profiles!mentor_profiles_profile_id_fkey(display_name, tone))")
          .in("question_id", ids),
    supabase
      .from("notifications")
      .select("question_id")
      .eq("user_id", viewer.id)
      .eq("kind", "message")
      .is("read_at", null)
      .in("question_id", ids),
  ]);
  if (questions.error) fail("conversations", questions.error);
  if (feed.error) fail("conversations", feed.error);
  if (messages.error) fail("messages", messages.error);
  if (assignments.error) fail("assigned mentors", assignments.error);
  if (unread.error) fail("unread messages", unread.error);

  const feedById = new Map(feed.data.map((f) => [f.id, f]));
  type AssignmentRow = {
    question_id: string;
    status: AssignmentStatus;
    mentor_profiles: { profiles: { display_name: string; tone: string } | null } | null;
  };
  const unreadByQuestion = new Map<string, number>();
  for (const n of unread.data) if (n.question_id) unreadByQuestion.set(n.question_id, (unreadByQuestion.get(n.question_id) ?? 0) + 1);

  const threads = questions.data.map<ConversationThread>((q) => {
    const f = feedById.get(q.id);
    const own = messages.data.filter((m) => m.question_id === q.id);
    const mentors =
      kind === "asker"
        ? f?.mentor_name
          ? [{ name: f.mentor_name, tone: "violet" as Tone, status: "accepted" as AssignmentStatus }]
          : []
        : (assignments.data as unknown as AssignmentRow[])
            .filter((a) => a.question_id === q.id)
            .map((a) => ({
              name: a.mentor_profiles?.profiles?.display_name ?? "Mentor",
              tone: (a.mentor_profiles?.profiles?.tone ?? "violet") as Tone,
              status: a.status,
            }));
    return {
      id: q.id,
      code: q.code,
      title: q.title,
      status: q.status,
      priority: q.priority,
      categorySlug: f?.category_slug ?? "",
      anonymous: q.is_anonymous,
      askerName: f?.asked_by ?? null,
      mentors,
      messages: own.map((m) => ({
        id: m.id,
        senderKind: m.sender_kind,
        senderName: m.public_sender_id ? (m.profiles?.display_name ?? null) : null,
        audience: m.audience,
        body: m.body,
        at: m.created_at,
        mine: kind === "asker" ? m.sender_kind === "asker" : m.public_sender_id === viewer.id,
      })),
      unread: unreadByQuestion.get(q.id) ?? 0,
      lastAt: own.at(-1)?.created_at ?? q.created_at,
    };
  });

  return threads.sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}
