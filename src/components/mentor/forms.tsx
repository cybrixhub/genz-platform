"use client";

import { useState, useTransition, type FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import type { ActionResult } from "@/lib/actions/member";
import { respondToAssignment, saveVideoAnswer, updateMentorProfile } from "@/lib/actions/mentor";
import { actionButtonStyles } from "@/components/dashboard/action-button";
import { inputStyles } from "@/components/forms/field";
import { youtubeId } from "@/lib/youtube";
import { cn } from "@/lib/utils";

function useAction() {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  function run(action: () => Promise<ActionResult>, message?: string, onDone?: () => void) {
    setError(null);
    setSaved(null);
    start(async () => {
      const result = await action();
      if (result.ok) {
        setSaved(message ?? null);
        onDone?.();
      } else setError(result.error);
    });
  }
  return { pending, error, saved, run };
}

function Feedback({ error, saved }: { error: string | null; saved?: string | null }) {
  if (error)
    return (
      <p role="alert" className="text-sm font-medium text-rose-deep">
        {error}
      </p>
    );
  if (saved)
    return (
      <p role="status" className="text-sm font-medium text-teal-deep">
        {saved}
      </p>
    );
  return null;
}

const small = cn(inputStyles, "h-10 text-sm");

export function AssignmentReply({ assignmentId, code }: { assignmentId: string; code: string }) {
  const { pending, error, run } = useAction();
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState("");

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => respondToAssignment(assignmentId, true))}
          className={actionButtonStyles("primary")}
        >
          {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
          Accept
        </button>
        <button type="button" onClick={() => setDeclining((v) => !v)} aria-expanded={declining} className={actionButtonStyles("paper")}>
          Decline
        </button>
      </div>
      {declining ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(() => respondToAssignment(assignmentId, false, reason));
          }}
          className="grid gap-2"
        >
          <label>
            <span className="sr-only">Why are you declining {code}? (optional)</span>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={500}
              placeholder="Reason, so the admin can reassign (optional)"
              className={small}
            />
          </label>
          <div>
            <button type="submit" disabled={pending} className={actionButtonStyles("danger")}>
              Decline {code}
            </button>
          </div>
        </form>
      ) : null}
      <Feedback error={error} />
    </div>
  );
}

/**
 * Add or edit the YouTube answer for an accepted question. Save keeps a draft;
 * "Send for review" hands it to the admin team, after which it is locked.
 */
export function VideoAnswerForm({
  questionId,
  video,
}: {
  questionId: string;
  video?: { id: string; title: string; description: string; videoUrl: string | null };
}) {
  const { pending, error, saved, run } = useAction();
  const [url, setUrl] = useState(video?.videoUrl ?? "");
  const id = youtubeId(url);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const send = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "submit";
    const form = new FormData(e.currentTarget);
    run(
      () =>
        saveVideoAnswer({
          questionId,
          videoId: video?.id,
          title: String(form.get("title") ?? ""),
          description: String(form.get("description") ?? ""),
          url,
          submit: send,
        }),
      send ? "Sent for review. The admin team has been notified." : "Draft saved.",
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-3">
      <label className="grid gap-1 text-sm font-semibold">
        YouTube link
        <input
          type="url"
          required
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://youtu.be/…"
          aria-invalid={url !== "" && !id}
          className={small}
        />
        {url && !id ? (
          <span className="text-xs font-medium text-rose-deep">That isn&apos;t a YouTube video link.</span>
        ) : (
          <span className="text-xs font-normal text-ink-muted">Upload to YouTube (public or unlisted), then paste the link.</span>
        )}
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Title
        <input name="title" required minLength={5} maxLength={120} defaultValue={video?.title ?? ""} className={small} />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Description <span className="font-normal text-ink-muted">(optional)</span>
        <textarea name="description" maxLength={2000} defaultValue={video?.description ?? ""} className={cn(inputStyles, "min-h-20 text-sm")} />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" value="save" disabled={pending} className={actionButtonStyles("paper")}>
          Save draft
        </button>
        <button type="submit" value="submit" disabled={pending || !id} className={actionButtonStyles("primary")}>
          {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
          Send for review
        </button>
      </div>
      <Feedback error={error} saved={saved} />
    </form>
  );
}

export function MentorProfileForm({
  profile,
}: {
  profile: { displayName: string; intro: string; qualifications: string; expertise: string[]; bio: string; avatarUrl: string };
}) {
  const { pending, error, saved, run } = useAction();

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    run(
      () =>
        updateMentorProfile({
          displayName: String(form.get("displayName") ?? ""),
          intro: String(form.get("intro") ?? ""),
          qualifications: String(form.get("qualifications") ?? ""),
          expertise: String(form.get("expertise") ?? "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          bio: String(form.get("bio") ?? ""),
          avatarUrl: String(form.get("avatarUrl") ?? ""),
        }),
      "Profile saved.",
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <label className="grid gap-1 text-sm font-semibold">
        Name
        <input name="displayName" required minLength={2} maxLength={60} defaultValue={profile.displayName} className={small} />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Profile picture link <span className="font-normal text-ink-muted">(https, optional)</span>
        <input name="avatarUrl" type="url" maxLength={500} defaultValue={profile.avatarUrl} className={small} />
      </label>
      <label className="grid gap-1 text-sm font-semibold sm:col-span-2">
        Intro <span className="font-normal text-ink-muted">(on your public profile, up to 300 characters)</span>
        <textarea name="intro" maxLength={300} defaultValue={profile.intro} className={cn(inputStyles, "min-h-20 text-sm")} />
      </label>
      <label className="grid gap-1 text-sm font-semibold sm:col-span-2">
        Qualifications
        <input name="qualifications" maxLength={300} defaultValue={profile.qualifications} className={small} />
      </label>
      <label className="grid gap-1 text-sm font-semibold sm:col-span-2">
        Expertise <span className="font-normal text-ink-muted">(comma-separated, up to eight)</span>
        <input name="expertise" defaultValue={profile.expertise.join(", ")} className={small} />
      </label>
      <label className="grid gap-1 text-sm font-semibold sm:col-span-2">
        Short bio <span className="font-normal text-ink-muted">(up to 280 characters)</span>
        <textarea name="bio" maxLength={280} defaultValue={profile.bio} className={cn(inputStyles, "min-h-16 text-sm")} />
      </label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className={actionButtonStyles("primary")}>
          {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
          Save profile
        </button>
        <Feedback error={error} saved={saved} />
      </div>
    </form>
  );
}
