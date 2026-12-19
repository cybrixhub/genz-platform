"use client";

import Link from "next/link";
import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Clock, EyeOff, Flame, Lock, PenSquare, Search, SendHorizontal, ShieldCheck, X } from "lucide-react";
import type { Category, ConversationThread, ConversationViewer, MessageAudience, ThreadMessage, Tone } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { StatusPill } from "./status";
import { assignmentStatus } from "@/lib/status";
import { formatClock, formatDay, formatRelative } from "@/lib/format";
import { markNotificationsRead } from "@/lib/actions/member";
import { sendMessage } from "@/lib/actions/messages";
import { cn } from "@/lib/utils";

const senderLabel = { asker: "Asker", mentor: "Mentor", admin: "Admin" } as const;
const senderColor = { asker: "text-teal-deep", mentor: "text-indigo-deep", admin: "text-rose-deep" } as const;

export interface InboxMentor {
  id: string;
  slug: string;
  name: string;
  title: string;
  tone: Tone;
  avatarUrl: string | null;
  expertise: string[];
  topics: string[];
}

type Pending = ThreadMessage & { pending?: true };

/**
 * Question conversations, laid out like a chat app: list on the left, open chat on
 * the right; on phones an open chat fills the screen. Which threads and messages a
 * viewer gets is decided by the database (RLS); this component only renders them.
 * New messages arrive through Realtime notifications (see LiveUpdates).
 */
export function ConversationInbox({
  threads,
  viewer,
  categories,
  now,
  initialOpenId,
  mentors = [],
}: {
  threads: ConversationThread[];
  viewer: ConversationViewer;
  categories: Record<string, Category>;
  now: string;
  initialOpenId?: string;
  /** Mentors an asker can start a new chat with. */
  mentors?: InboxMentor[];
}) {
  const router = useRouter();
  const [openId, setOpenId] = useState(
    threads.some((t) => t.id === initialOpenId) ? initialOpenId : undefined,
  );
  const [showThread, setShowThread] = useState(Boolean(initialOpenId && threads.some((t) => t.id === initialOpenId)));
  const [query, setQuery] = useState("");
  const [picking, setPicking] = useState(false);
  const nowDate = new Date(now);
  const open = threads.find((t) => t.id === (openId ?? threads[0]?.id));

  const q = query.trim().toLowerCase();
  const visible = q
    ? threads.filter((t) =>
        [t.title, t.code, contactOf(t, viewer) ?? "", t.messages.at(-1)?.body ?? ""].some((s) => s.toLowerCase().includes(q)),
      )
    : threads;

  // Opening a chat marks its message notifications read.
  const unreadOpen = open?.unread ?? 0;
  const openThreadId = open?.id;
  useEffect(() => {
    if (openThreadId && unreadOpen > 0) void markNotificationsRead(openThreadId);
  }, [openThreadId, unreadOpen]);

  // Admins get no message notifications (that would flood them), so their inbox checks every 20s.
  useEffect(() => {
    if (viewer !== "admin") return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 20_000);
    return () => clearInterval(id);
  }, [viewer, router]);

  const messagesRef = useRef<HTMLOListElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const list = messagesRef.current;
    if (list) list.scrollTop = list.scrollHeight;
    if (showThread) backRef.current?.focus(); // Only visible, and so only focusable, on phones.
  }, [openThreadId, showThread, open?.messages.length]);

  return (
    <div className="card overflow-hidden rounded-2xl bg-paper lg:grid lg:h-[calc(100dvh-13rem)] lg:min-h-[34rem] lg:grid-cols-[21rem_minmax(0,1fr)]">
      <section
        aria-labelledby="threads-title"
        className={cn("flex min-w-0 flex-col border-line lg:overflow-hidden lg:border-r", showThread && "hidden lg:flex")}
      >
        <div className="flex items-center justify-between gap-2 px-4 pb-2 pt-4">
          <h2 id="threads-title" className="text-xl font-bold">
            Chats
          </h2>
          {viewer === "asker" ? (
            <button
              type="button"
              onClick={() => setPicking((v) => !v)}
              aria-expanded={picking}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand px-3.5 text-sm font-semibold text-paper hover:bg-brand-deep"
            >
              <PenSquare className="size-4" aria-hidden="true" />
              New chat
            </button>
          ) : null}
        </div>

        {picking ? (
          <MentorPicker mentors={mentors} onClose={() => setPicking(false)} />
        ) : (
          <>
            <div className="px-4 pb-2">
              <label className="relative block">
                <span className="sr-only">Search chats</span>
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by question, code or name"
                  className="h-10 w-full rounded-full bg-cloud pl-10 pr-4 text-sm placeholder:text-ink-muted"
                />
              </label>
            </div>
            {threads.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-ink-muted">
                {viewer === "asker"
                  ? "No chats yet. Every question you ask gets its own chat with the team and your mentor."
                  : viewer === "mentor"
                    ? "No chats yet. Each question assigned to you opens a chat here."
                    : "No conversations yet. They appear as questions come in."}
              </p>
            ) : visible.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-ink-muted">No chats match “{query}”.</p>
            ) : (
              <ul className="lg:overflow-y-auto">
                {visible.map((thread) => (
                  <li key={thread.id}>
                    <ThreadRow
                      thread={thread}
                      viewer={viewer}
                      category={categories[thread.categorySlug]}
                      now={nowDate}
                      selected={thread.id === open?.id}
                      onOpen={() => {
                        setOpenId(thread.id);
                        setShowThread(true);
                      }}
                    />
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>

      {open ? (
        <section
          aria-labelledby="thread-title"
          className={cn(
            "min-h-0 min-w-0 flex-col bg-paper lg:static lg:z-auto lg:flex",
            showThread ? "fixed inset-0 z-50 flex" : "hidden",
          )}
        >
          <header className="flex items-start gap-3 border-b border-line px-3 py-3 sm:px-4">
            <button
              type="button"
              ref={backRef}
              aria-label="Back to chats"
              onClick={() => setShowThread(false)}
              className="-mr-1 inline-flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-cloud lg:hidden"
            >
              <ArrowLeft className="size-5" aria-hidden="true" />
            </button>
            <div className="min-w-0 flex-1">
              <h2 id="thread-title" className="font-semibold leading-snug">
                {open.title}
              </h2>
              <p className="mt-0.5 text-sm text-ink-muted">
                {open.anonymous ? <EyeOff className="mr-1.5 inline size-3.5 align-[-2px]" aria-hidden="true" /> : null}
                {participants(open, viewer)}
              </p>
              <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                <StatusPill status={open.status} />
                {open.code}
              </p>
            </div>
          </header>

          <Thread key={open.id} thread={open} viewer={viewer} now={nowDate} listRef={messagesRef} />
        </section>
      ) : (
        <div className="hidden items-center justify-center p-8 text-center text-ink-muted lg:flex">
          Pick a chat to read it.
        </div>
      )}
    </div>
  );
}

/** Messages and composer of one chat. Sent messages show at once, then the server copy replaces them. */
function Thread({
  thread,
  viewer,
  now,
  listRef,
}: {
  thread: ConversationThread;
  viewer: ConversationViewer;
  now: Date;
  listRef: React.RefObject<HTMLOListElement | null>;
}) {
  const [messages, addPending] = useOptimistic<Pending[], Pending>(thread.messages, (list, message) => [...list, message]);

  return (
    <>
      <ol
        ref={listRef}
        aria-label="Messages"
        aria-live="polite"
        className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto overscroll-contain bg-wall px-3 py-4 sm:px-5"
      >
        {messages.length === 0 ? (
          <li className="m-auto max-w-xs rounded-xl bg-paper px-4 py-3 text-center text-sm text-ink-muted">
            No messages yet. Say hello, or add details that help with the answer.
          </li>
        ) : null}
        {messages.map((message, index) => {
          const previous = messages[index - 1];
          const newDay = !previous || formatDay(previous.at, now) !== formatDay(message.at, now);
          const grouped = !newDay && previous.senderKind === message.senderKind && previous.senderName === message.senderName && previous.mine === message.mine;
          return (
            <MessageBubble
              key={message.id}
              message={message}
              viewer={viewer}
              day={newDay ? formatDay(message.at, now) : null}
              grouped={grouped}
            />
          );
        })}
      </ol>

      <Composer
        viewer={viewer}
        thread={thread}
        onSend={(body, audience) =>
          addPending({
            id: `pending-${Date.now()}`,
            senderKind: viewer,
            senderName: null,
            audience,
            body,
            at: new Date().toISOString(),
            mine: true,
            pending: true,
          })
        }
      />
    </>
  );
}

function contactOf(thread: ConversationThread, viewer: ConversationViewer) {
  // The other side of the chat: the mentor to askers, the asker to staff.
  return viewer === "asker" ? (thread.mentors[0]?.name ?? "Ask GenZ team") : (thread.askerName ?? "Anonymous asker");
}

function ThreadRow({
  thread,
  viewer,
  category,
  now,
  selected,
  onOpen,
}: {
  thread: ConversationThread;
  viewer: ConversationViewer;
  category?: Category;
  now: Date;
  selected: boolean;
  onOpen: () => void;
}) {
  const last = thread.messages.at(-1);
  const unread = thread.unread > 0;
  const contact = contactOf(thread, viewer);
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onOpen}
      className={cn(
        "flex w-full gap-3 px-4 py-3 text-left transition-colors focus-visible:-outline-offset-2",
        selected ? "lg:bg-cloud" : "hover:bg-cloud",
      )}
    >
      <Avatar name={viewer === "asker" || thread.askerName ? contact : null} tone={category?.tone} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="min-w-0 flex-1 truncate font-semibold">{contact}</span>
          <span className={cn("shrink-0 text-xs", unread ? "font-semibold text-brand" : "text-ink-muted")}>
            {formatRelative(thread.lastAt, now)}
          </span>
        </span>
        <span className="mt-0.5 flex items-center gap-1 text-sm">
          {thread.priority === "urgent" ? <Flame className="size-3.5 shrink-0 text-live" aria-label="Urgent" /> : null}
          <span className="truncate">
            {thread.code} · {thread.title}
          </span>
        </span>
        <span className="mt-0.5 flex items-center gap-2 text-sm text-ink-muted">
          <span className="min-w-0 flex-1 truncate">
            {last ? `${nameOf(last)}: ${last.body}` : "No messages yet"}
          </span>
          {unread ? (
            <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-semibold text-paper">
              {thread.unread}
              <span className="sr-only"> unread</span>
            </span>
          ) : null}
        </span>
      </span>
    </button>
  );
}

function participants(thread: ConversationThread, viewer: ConversationViewer) {
  const asker =
    viewer === "asker" ? (thread.anonymous ? "You (anonymous)" : "You") : (thread.askerName ?? "Anonymous asker");
  const mentors = thread.mentors
    .filter((m) => viewer === "admin" || m.status !== "declined")
    .map((m) => (viewer === "asker" ? m.name : `${m.name} (${assignmentStatus[m.status].label.toLowerCase()})`));
  return [asker, ...mentors, "Ask GenZ team"].join(", ");
}

function nameOf(message: ThreadMessage) {
  if (message.mine) return "You";
  return message.senderName ?? (message.senderKind === "asker" ? "Anonymous asker" : senderLabel[message.senderKind]);
}

function MessageBubble({
  message,
  viewer,
  day,
  grouped,
}: {
  message: Pending;
  viewer: ConversationViewer;
  day: string | null;
  grouped: boolean;
}) {
  const mine = message.mine;
  const staff = message.audience === "staff";
  return (
    <li className={cn("flex flex-col", !grouped && !day && "mt-1.5")}>
      {day ? (
        <span className="mb-3 mt-1 self-center rounded-lg bg-paper px-3 py-1 text-xs text-ink-muted">{day}</span>
      ) : null}
      <div
        className={cn(
          "max-w-[85%] whitespace-pre-wrap break-words px-3 py-2 text-[0.9375rem] leading-relaxed sm:max-w-[75%]",
          mine ? "bubble-out self-end" : "bubble-in self-start",
          message.pending && "opacity-70",
        )}
        style={staff ? { background: "var(--color-note)" } : undefined}
      >
        {grouped || mine ? (
          <span className="sr-only">{nameOf(message)}: </span>
        ) : (
          <p className="text-sm leading-snug">
            <span className={cn("font-semibold", senderColor[message.senderKind])}>{nameOf(message)}</span>{" "}
            {message.senderName ? <span className="text-ink-muted">{senderLabel[message.senderKind]}</span> : null}
          </p>
        )}
        {staff && viewer !== "asker" ? (
          <p className="flex items-center gap-1 text-xs text-ink-soft">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Staff only, hidden from the asker
          </p>
        ) : null}
        {message.body}
        <span className="float-right ml-3 mt-2 inline-flex items-center gap-1 text-[0.6875rem] leading-none text-ink-muted">
          <time dateTime={message.at}>{formatClock(message.at)}</time>
          {mine ? (
            message.pending ? (
              <Clock className="size-3.5" aria-label="Sending" />
            ) : (
              <Check className="size-3.5" aria-label="Sent" />
            )
          ) : null}
        </span>
      </div>
    </li>
  );
}

function Composer({
  viewer,
  thread,
  onSend,
}: {
  viewer: ConversationViewer;
  thread: ConversationThread;
  onSend: (body: string, audience: MessageAudience) => void;
}) {
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState<MessageAudience>("everyone");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const closed = thread.status === "closed";

  function submit() {
    const text = body.trim();
    if (!text || pending) return;
    setError(null);
    start(async () => {
      onSend(text, audience);
      setBody("");
      const result = await sendMessage({ questionId: thread.id, body: text, audience });
      if (!result.ok) {
        setError(result.error);
        setBody(text);
      }
    });
  }

  if (closed) {
    return (
      <p className="flex items-center gap-1.5 border-t border-line bg-paper p-4 text-sm text-ink-muted">
        <Lock className="size-4 shrink-0" aria-hidden="true" />
        This question is closed, so the chat is read-only.
      </p>
    );
  }

  return (
    <form
      className="border-t border-line bg-paper p-3 sm:px-4"
      aria-label="Write a message"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      {viewer !== "asker" ? (
        <fieldset className="mb-2.5 flex flex-wrap gap-2 text-xs font-medium">
          <legend className="sr-only">Who sees this message</legend>
          <label
            className={cn(
              "inline-flex cursor-pointer items-center rounded-full px-3 py-1.5 has-[:focus-visible]:outline-2",
              audience === "everyone" ? "bg-brand-soft text-brand-deep" : "bg-cloud text-ink-soft",
            )}
          >
            <input
              type="radio"
              name="audience"
              checked={audience === "everyone"}
              onChange={() => setAudience("everyone")}
              className="sr-only"
            />
            Everyone in this chat
          </label>
          <label
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 has-[:focus-visible]:outline-2",
              audience === "staff" ? "bg-note text-ink" : "bg-cloud text-ink-soft",
            )}
          >
            <input type="radio" name="audience" checked={audience === "staff"} onChange={() => setAudience("staff")} className="sr-only" />
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Staff only
          </label>
        </fieldset>
      ) : null}
      <div className="flex items-end gap-2">
        <label htmlFor={`message-${thread.id}`} className="sr-only">
          Message
        </label>
        <textarea
          id={`message-${thread.id}`}
          rows={1}
          value={body}
          maxLength={2000}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={audience === "staff" ? "Note for the team and mentors" : "Message"}
          className="max-h-40 min-h-12 min-w-0 flex-1 resize-none rounded-3xl bg-cloud px-5 py-3 text-[0.9375rem] leading-normal placeholder:text-ink-muted [field-sizing:content]"
        />
        <button
          type="submit"
          disabled={!body.trim() || pending}
          aria-label="Send"
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-brand text-paper hover:bg-brand-deep disabled:opacity-60"
        >
          <SendHorizontal className="size-5" aria-hidden="true" />
        </button>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-sm font-medium text-rose-deep">
          {error}
        </p>
      ) : null}
      <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-muted">
        <Lock className="size-3.5 shrink-0" aria-hidden="true" />
        {viewer === "asker"
          ? thread.anonymous
            ? "Your name is never shown to mentors in an anonymous question."
            : "Your mentor and the Ask GenZ team see this chat."
          : thread.anonymous
            ? "The asker is anonymous. Staff-only notes are never shown to them."
            : "Staff-only notes are never shown to the asker."}
      </p>
    </form>
  );
}

/** Start a new chat: every chat is a question, so this picks a mentor and opens the Ask form. */
function MentorPicker({ mentors, onClose }: { mentors: InboxMentor[]; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const list = q
    ? mentors.filter((m) => [m.name, m.title, ...m.expertise, ...m.topics].some((s) => s.toLowerCase().includes(q)))
    : mentors;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 px-4 pb-2">
        <label className="relative block flex-1">
          <span className="sr-only">Search mentors</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search mentors or topics"
            className="h-10 w-full rounded-full bg-cloud pl-10 pr-4 text-sm placeholder:text-ink-muted"
          />
        </label>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close new chat"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-cloud"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
      <p className="px-4 pb-2 text-xs text-ink-muted">
        Each chat starts with a question. Pick a mentor you&apos;d like, and our team makes the final match.
      </p>
      <ul className="lg:overflow-y-auto">
        <li>
          <Link href="/questions/ask" className="flex items-center gap-3 px-4 py-3 hover:bg-cloud">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-deep">
              <PenSquare className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-semibold">Ask without choosing</span>
              <span className="block text-sm text-ink-muted">We&apos;ll match you with the right mentor.</span>
            </span>
          </Link>
        </li>
        {list.map((m) => (
          <li key={m.id}>
            <Link href={`/questions/ask?mentor=${m.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-cloud">
              <Avatar name={m.name} tone={m.tone} src={m.avatarUrl} />
              <span className="min-w-0">
                <span className="block truncate font-semibold">{m.name}</span>
                <span className="block truncate text-sm text-ink-muted">{m.title}</span>
                {m.expertise.length ? (
                  <span className="block truncate text-xs text-ink-muted">{m.expertise.slice(0, 3).join(" · ")}</span>
                ) : null}
              </span>
            </Link>
          </li>
        ))}
        {mentors.length === 0 ? (
          <li className="px-4 py-6 text-sm text-ink-muted">No mentors are listed yet. You can still ask; our team will answer.</li>
        ) : list.length === 0 ? (
          <li className="px-4 py-6 text-sm text-ink-muted">No mentors match “{query}”.</li>
        ) : null}
      </ul>
    </div>
  );
}
