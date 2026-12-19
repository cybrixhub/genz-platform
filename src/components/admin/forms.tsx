"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import type { Category, SiteBlock } from "@/types";
import type { ActionResult } from "@/lib/actions/member";
import {
  assignMentor,
  reviewApplication,
  reviewVideo,
  updateCategory,
  updateSiteBlock,
} from "@/lib/actions/admin";
import { actionButtonStyles } from "@/components/dashboard/action-button";
import { inputStyles } from "@/components/forms/field";
import { cn } from "@/lib/utils";

/** Runs an action from a form submit and keeps its error and pending state. */
function useAction() {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  function run(action: () => Promise<ActionResult>, onDone?: () => void) {
    setError(null);
    setSaved(false);
    start(async () => {
      const result = await action();
      if (result.ok) {
        setSaved(true);
        onDone?.();
      } else setError(result.error);
    });
  }
  return { pending, error, saved, run };
}

function Submit({ pending, children, variant = "primary" }: { pending: boolean; children: ReactNode; variant?: "primary" | "paper" | "danger" }) {
  return (
    <button type="submit" disabled={pending} className={actionButtonStyles(variant)}>
      {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

function Problem({ error }: { error: string | null }) {
  return error ? (
    <p role="alert" className="text-sm font-medium text-rose-deep">
      {error}
    </p>
  ) : null;
}

const small = cn(inputStyles, "h-10 text-sm");

/** Assign a question to a mentor, with an optional deadline and note. Mentors who cover the topic come first. */
export function AssignForm({
  questionId,
  categorySlug,
  mentors,
  exclude = [],
}: {
  questionId: string;
  categorySlug: string;
  mentors: { id: string; name: string; categorySlugs: string[] }[];
  exclude?: string[];
}) {
  const { pending, error, run } = useAction();
  const options = mentors
    .filter((m) => !exclude.includes(m.id))
    .sort((a, b) => Number(b.categorySlugs.includes(categorySlug)) - Number(a.categorySlugs.includes(categorySlug)));

  if (options.length === 0) {
    return <p className="text-sm text-ink-muted">No other mentors to assign. Create a mentor account first.</p>;
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const target = e.currentTarget;
    run(
      () =>
        assignMentor({
          questionId,
          mentorId: String(form.get("mentorId")),
          dueAt: String(form.get("dueAt") ?? "") || undefined,
          note: String(form.get("note") ?? ""),
        }),
      () => target.reset(),
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_10rem]">
      <label className="sm:col-span-1">
        <span className="sr-only">Mentor</span>
        <select name="mentorId" required className={small} defaultValue="">
          <option value="" disabled>
            Choose a mentor
          </option>
          {options.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
              {m.categorySlugs.includes(categorySlug) ? " (covers this topic)" : ""}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="sr-only">Deadline (optional)</span>
        <input type="date" name="dueAt" className={small} aria-label="Deadline (optional)" />
      </label>
      <label className="sm:col-span-2">
        <span className="sr-only">Note for the mentor (optional)</span>
        <input name="note" maxLength={500} placeholder="Note for the mentor (optional)" className={small} />
      </label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <Submit pending={pending}>Assign</Submit>
        <Problem error={error} />
      </div>
    </form>
  );
}

/** Review buttons for a video answer, with a feedback box for "Request changes". */
export function VideoReview({ videoId, status }: { videoId: string; status: "submitted" | "under_review" | "approved" }) {
  const { pending, error, run } = useAction();
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState("");
  const next = status === "submitted" ? "under_review" : status === "under_review" ? "approved" : "published";
  const nextLabel = status === "submitted" ? "Start review" : status === "under_review" ? "Approve" : "Publish";

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2 md:justify-end">
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => reviewVideo({ videoId, status: next }))}
          className={actionButtonStyles("primary")}
        >
          {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
          {nextLabel}
        </button>
        <button type="button" onClick={() => setAsking((v) => !v)} aria-expanded={asking} className={actionButtonStyles("paper")}>
          Request changes
        </button>
      </div>
      {asking ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(() => reviewVideo({ videoId, status: "rejected", note }), () => setAsking(false));
          }}
          className="grid gap-2"
        >
          <label>
            <span className="sr-only">What should the mentor change?</span>
            <textarea
              required
              maxLength={1000}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What should the mentor change?"
              className={cn(inputStyles, "min-h-20 text-sm")}
            />
          </label>
          <div>
            <Submit pending={pending} variant="danger">
              Send back to mentor
            </Submit>
          </div>
        </form>
      ) : null}
      <Problem error={error} />
    </div>
  );
}

export function ApplicationReview({ applicationId }: { applicationId: string }) {
  const { pending, error, run } = useAction();
  const [note, setNote] = useState("");
  return (
    <div className="grid gap-2">
      <label>
        <span className="sr-only">Note to the applicant (needed to reject)</span>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={1000}
          rows={3}
          placeholder="Note to the applicant. Needed to reject, so they know what to improve."
          className={cn(inputStyles, "min-h-20 text-sm")}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => reviewApplication(applicationId, true, note))}
          className={actionButtonStyles("primary")}
        >
          Approve as mentor
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => reviewApplication(applicationId, false, note))}
          className={actionButtonStyles("danger")}
        >
          Reject
        </button>
      </div>
      <Problem error={error} />
    </div>
  );
}

export function SiteBlockForm({ block }: { block: SiteBlock }) {
  const { pending, error, saved, run } = useAction();
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    run(() =>
      updateSiteBlock({
        id: block.id,
        title: String(form.get("title") ?? ""),
        body: String(form.get("body") ?? ""),
        ctaLabel: String(form.get("ctaLabel") ?? ""),
        ctaHref: String(form.get("ctaHref") ?? ""),
        isPublished: form.get("isPublished") === "on",
      }),
    );
  }
  return (
    <form onSubmit={submit} className="grid gap-2">
      <label className="grid gap-1 text-xs font-semibold">
        Title
        <input name="title" defaultValue={block.title} required maxLength={160} className={small} />
      </label>
      <label className="grid gap-1 text-xs font-semibold">
        Text
        <textarea name="body" defaultValue={block.body} maxLength={2000} className={cn(inputStyles, "min-h-20 text-sm")} />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="grid gap-1 text-xs font-semibold">
          Button text
          <input name="ctaLabel" defaultValue={block.ctaLabel ?? ""} maxLength={40} className={small} />
        </label>
        <label className="grid gap-1 text-xs font-semibold">
          Button link
          <input name="ctaHref" defaultValue={block.ctaHref ?? ""} maxLength={200} placeholder="/questions" className={small} />
        </label>
      </div>
      <label className="inline-flex items-center gap-2 text-sm">
        <input type="checkbox" name="isPublished" defaultChecked={block.isPublished} className="accent-[var(--color-brand)]" />
        Published
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <Submit pending={pending}>Save</Submit>
        {saved ? <span className="text-sm font-medium text-teal-deep">Saved</span> : null}
        <Problem error={error} />
      </div>
    </form>
  );
}

export function CategoryForm({ category }: { category: Category }) {
  const { pending, error, saved, run } = useAction();
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    run(() =>
      updateCategory({
        id: category.id,
        name: String(form.get("name") ?? ""),
        shortName: String(form.get("shortName") ?? ""),
        description: String(form.get("description") ?? ""),
      }),
    );
  }
  return (
    <form onSubmit={submit} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_10rem]">
      <label className="grid gap-1 text-xs font-semibold">
        Name
        <input name="name" defaultValue={category.name} required maxLength={60} className={small} />
      </label>
      <label className="grid gap-1 text-xs font-semibold">
        Short name
        <input name="shortName" defaultValue={category.shortName} required maxLength={24} className={small} />
      </label>
      <label className="grid gap-1 text-xs font-semibold sm:col-span-2">
        Description
        <textarea name="description" defaultValue={category.description} maxLength={300} className={cn(inputStyles, "min-h-16 text-sm")} />
      </label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <Submit pending={pending} variant="paper">
          Save topic
        </Submit>
        {saved ? <span className="text-sm font-medium text-teal-deep">Saved</span> : null}
        <Problem error={error} />
      </div>
    </form>
  );
}
