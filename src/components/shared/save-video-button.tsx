"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { toggleSavedVideo } from "@/lib/actions/member";
import { cn } from "@/lib/utils";

export function SaveVideoButton({
  videoId,
  saved,
  signedIn,
  returnTo,
}: {
  videoId: string;
  saved: boolean;
  signedIn: boolean;
  returnTo: string;
}) {
  const [shown, setShown] = useOptimistic(saved);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const base = "inline-flex h-10 items-center gap-1.5 rounded-full border border-line px-4 text-sm font-semibold hover:bg-cloud";

  if (!signedIn) {
    return (
      <Link href={`/login?next=${encodeURIComponent(returnTo)}`} className={base}>
        <Bookmark className="size-4" aria-hidden="true" />
        Log in to save
      </Link>
    );
  }
  return (
    <span className="inline-flex flex-col gap-1">
      <button
        type="button"
        aria-pressed={shown}
        disabled={pending}
        onClick={() => {
          setError(null);
          start(async () => {
            setShown(!shown);
            const result = await toggleSavedVideo(videoId, !shown);
            if (!result.ok) setError(result.error);
          });
        }}
        className={cn(base, shown && "bg-brand-soft text-brand-deep")}
      >
        {shown ? <BookmarkCheck className="size-4" aria-hidden="true" /> : <Bookmark className="size-4" aria-hidden="true" />}
        {shown ? "Saved" : "Save"}
      </button>
      {error ? (
        <span role="alert" className="text-xs font-medium text-rose-deep">
          {error}
        </span>
      ) : null}
    </span>
  );
}
