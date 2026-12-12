"use client";

import { useState } from "react";
import { ArrowLeft, EyeOff, Flame, Lock, ShieldCheck } from "lucide-react";
import type { Category, ConversationThread, ConversationViewer, MessageSender, ThreadMessage } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { AssignmentPill, StatusPill } from "./status";
import { LockedAction } from "./widgets";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

const senderLabel: Record<MessageSender, string> = { asker: "Asker", mentor: "Mentor", admin: "Admin" };

/**
 * Question conversations: thread list + open thread.
 * lg and up: side by side. Phones: the list, then the thread with a back button.
 * Which threads and messages a viewer gets is decided by the data layer
 * (and in production by RLS); this component only renders them.
 */
export function ConversationInbox({
  threads,
  viewer,
  categories,
  now,
}: {
  threads: ConversationThread[];
  viewer: ConversationViewer;
  categories: Record<string, Category>;
  now: string;
}) {
  const [openId, setOpenId] = useState(threads[0]?.id);
  const [showThread, setShowThread] = useState(false);
  const nowDate = new Date(now);
  const open = threads.find((t) => t.id === openId);

  if (threads.length === 0) {
    return (
      <p className="chunky rounded-[1.75rem] bg-paper p-8 text-center font-semibold text-ink-muted">
        No conversations yet. They start when a mentor or the team writes to you about a question.
      </p>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
      <section
        aria-labelledby="threads-title"
        className={cn("chunky min-w-0 rounded-[1.75rem] bg-paper lg:sticky lg:top-6", showThread && "hidden lg:block")}
      >
        <h2 id="threads-title" className="border-b-[2.5px] border-ink px-5 py-4 text-xl font-black tracking-[-0.035em]">
          Conversations
        </h2>
        <ul className="divide-y-2 divide-ink/10">
          {threads.map((thread) => {
            const last = thread.messages[thread.messages.length - 1];
            const selected = thread.id === openId;
            return (
              <li key={thread.id}>
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setOpenId(thread.id);
                    setShowThread(true);
                  }}
                  className={cn(
                    "block w-full px-5 py-4 text-left transition-colors",
                    selected ? "bg-butter" : "hover:bg-cloud",
                  )}
                >
                  <span className="flex items-center gap-2 text-xs font-bold text-ink-muted">
                    {thread.code}
                    {thread.priority === "urgent" ? (
                      <Flame className="size-3.5 text-ink" strokeWidth={2.75} aria-label="Urgent" />
                    ) : null}
                    {last ? <span className="ml-auto">{formatRelative(last.at, nowDate)}</span> : null}
                  </span>
                  <span className="mt-1 line-clamp-2 font-display text-sm font-extrabold leading-snug">{thread.title}</span>
                  {last ? (
                    <span className="mt-1 flex items-start gap-1.5 text-sm text-ink-muted">
                      <span className="line-clamp-1 min-w-0 flex-1">
                        {nameOf(last, viewer)}: {last.body}
                      </span>
                      {viewer !== "asker" && thread.unread > 0 ? (
                        <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-violet text-[0.6875rem] font-bold text-paper">
                          {thread.unread}
                          <span className="sr-only"> unread</span>
                        </span>
                      ) : null}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {open ? (
        <section
          aria-labelledby="thread-title"
          className={cn("chunky min-w-0 rounded-[1.75rem] bg-paper", !showThread && "hidden lg:block")}
        >
          <header className="border-b-[2.5px] border-ink px-5 py-4 sm:px-6">
            <button
              type="button"
              onClick={() => setShowThread(false)}
              className="-ml-2 mb-2 inline-flex items-center gap-1.5 rounded-xl px-2 py-2 font-display text-sm font-bold hover:bg-cloud lg:hidden"
            >
              <ArrowLeft className="size-4" strokeWidth={2.75} aria-hidden="true" />
              All conversations
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill status={open.status} />
              {categories[open.categorySlug] ? (
                <Chip tone={categories[open.categorySlug].tone}>{categories[open.categorySlug].shortName}</Chip>
              ) : null}
              <span className="text-xs font-bold text-ink-muted">{open.code}</span>
            </div>
            <h2 id="thread-title" className="mt-2 font-display text-lg font-extrabold leading-snug tracking-[-0.02em] sm:text-xl">
              {open.title}
            </h2>
            <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <div className="flex items-center gap-1.5">
                <dt className="font-bold">Asked by</dt>
                <dd className="inline-flex items-center gap-1 text-ink-muted">
                  {open.anonymous ? <EyeOff className="size-3.5" strokeWidth={2.75} aria-hidden="true" /> : null}
                  {viewer === "asker" ? (open.anonymous ? "You (anonymous)" : "You") : (open.askerName ?? "Anonymous asker")}
                </dd>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <dt className="font-bold">Mentors</dt>
                {open.mentors
                  .filter((m) => viewer === "admin" || m.status !== "declined")
                  .map((m) => (
                    <dd key={m.name} className="inline-flex items-center gap-1.5 text-ink-muted">
                      {m.name}
                      {viewer !== "asker" ? <AssignmentPill status={m.status} /> : null}
                    </dd>
                  ))}
              </div>
            </dl>
          </header>

          <ol className="grid gap-4 px-4 py-5 sm:px-6" aria-label="Messages">
            {open.messages.map((message) => (
              <MessageBubble key={message.id} message={message} viewer={viewer} now={nowDate} />
            ))}
          </ol>

          <Composer viewer={viewer} anonymous={open.anonymous} />
        </section>
      ) : null}
    </div>
  );
}

function nameOf(message: ThreadMessage, viewer: ConversationViewer) {
  if (message.senderKind === viewer && viewer === "asker") return "You";
  return message.senderName ?? "Anonymous asker";
}

function MessageBubble({ message, viewer, now }: { message: ThreadMessage; viewer: ConversationViewer; now: Date }) {
  const mine = message.senderKind === viewer;
  const staff = message.audience === "staff";
  return (
    <li className={cn("flex gap-2.5", mine && "flex-row-reverse")}>
      <Avatar
        name={message.senderName ?? "Anonymous"}
        tone={message.senderKind === "admin" ? "ink" : message.senderKind === "mentor" ? "violet" : "cyan"}
        size="xs"
      />
      <div className={cn("flex min-w-0 max-w-[85%] flex-col sm:max-w-[75%]", mine && "items-end")}>
        <p className={cn("flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs", mine && "justify-end")}>
          <span className="font-bold">{nameOf(message, viewer)}</span>
          <span className="font-semibold text-ink-muted">{senderLabel[message.senderKind]}</span>
          <time dateTime={message.at} className="text-ink-muted">
            {formatRelative(message.at, now)}
          </time>
        </p>
        <div
          className={cn(
            "mt-1 rounded-2xl border-2 px-3.5 py-2.5 text-[0.9375rem] leading-relaxed",
            staff ? "border-dashed border-ink bg-butter" : mine ? "border-ink bg-lilac" : "border-ink bg-paper",
            mine ? "rounded-tr-md" : "rounded-tl-md",
          )}
        >
          {staff ? (
            <span className="mb-1 flex items-center gap-1 text-[0.6875rem] font-bold uppercase tracking-wide">
              <ShieldCheck className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
              Staff only · hidden from the asker
            </span>
          ) : null}
          {message.body}
        </div>
      </div>
    </li>
  );
}

function Composer({ viewer, anonymous }: { viewer: ConversationViewer; anonymous: boolean }) {
  const staffCanNote = viewer !== "asker";
  return (
    <form className="border-t-[2.5px] border-ink p-4 sm:p-5" aria-label="Write a message" onSubmit={(e) => e.preventDefault()}>
      {staffCanNote ? (
        <fieldset disabled className="mb-3 flex flex-wrap gap-2">
          <legend className="sr-only">Who sees this message</legend>
          <label className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border-2 border-ink bg-ink px-3 py-1.5 text-xs font-bold text-paper">
            <input type="radio" name="audience" defaultChecked className="sr-only" />
            Everyone in this thread
          </label>
          <label className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border-2 border-dashed border-ink bg-butter px-3 py-1.5 text-xs font-bold">
            <input type="radio" name="audience" className="sr-only" />
            <ShieldCheck className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
            Staff only
          </label>
        </fieldset>
      ) : null}
      <label htmlFor="message-body" className="sr-only">
        Message
      </label>
      <textarea
        id="message-body"
        disabled
        rows={3}
        placeholder="Replies switch on when sign-in launches."
        className="w-full cursor-not-allowed resize-none rounded-2xl border-2 border-ink bg-cloud px-3.5 py-3 text-[0.9375rem] placeholder:text-ink-muted"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
          <Lock className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
          {viewer === "asker" && anonymous
            ? "Your name is never shown to mentors in an anonymous question."
            : "Messages are kept with the question for the review team."}
        </p>
        <LockedAction variant="primary">Send</LockedAction>
      </div>
    </form>
  );
}
