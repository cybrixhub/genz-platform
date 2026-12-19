"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { Check, Plus } from "lucide-react";
import { toggleFollow } from "@/lib/actions/member";
import { cn } from "@/lib/utils";

/** Follow / Following toggle. Signed-out visitors get a link to log in instead. */
export function FollowButton({
  mentorId,
  mentorSlug,
  following,
  signedIn,
  name,
}: {
  mentorId: string;
  mentorSlug: string;
  following: boolean;
  signedIn: boolean;
  name: string;
}) {
  const [shown, setShown] = useOptimistic(following);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const base = "inline-flex h-11 items-center justify-center gap-1.5 rounded-full border px-5 font-semibold transition-colors";

  if (!signedIn) {
    return (
      <Link href={`/login?next=${encodeURIComponent(`/mentors/${mentorSlug}`)}`} className={cn(base, "border-line bg-paper hover:bg-cloud")}>
        <Plus className="size-4" aria-hidden="true" />
        Log in to follow
      </Link>
    );
  }

  return (
    <span className="inline-flex flex-col gap-1">
      <button
        type="button"
        aria-pressed={shown}
        aria-label={shown ? `Unfollow ${name}` : `Follow ${name}`}
        disabled={pending}
        onClick={() => {
          setError(null);
          start(async () => {
            setShown(!shown);
            const result = await toggleFollow(mentorId, !shown);
            if (!result.ok) setError(result.error);
          });
        }}
        className={cn(base, shown ? "border-line bg-cloud text-ink hover:bg-paper" : "border-brand bg-brand text-paper hover:bg-brand-deep")}
      >
        {shown ? <Check className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
        {shown ? "Following" : "Follow"}
      </button>
      {error ? (
        <span role="alert" className="text-xs font-medium text-rose-deep">
          {error}
        </span>
      ) : null}
    </span>
  );
}
