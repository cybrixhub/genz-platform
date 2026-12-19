import { MinimalShell } from "@/components/layout/minimal-shell";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <MinimalShell>
      <div className="card w-full max-w-lg rounded-2xl bg-paper p-8 sm:p-10">
        <h1 className="text-3xl font-bold">Page not found</h1>
        <p className="mt-3 text-lg text-ink-soft">
          That link may be old, or this page isn&apos;t built yet. Try the questions instead.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/questions">Browse questions</ButtonLink>
          <ButtonLink href="/" variant="paper">
            Go home
          </ButtonLink>
        </div>
      </div>
    </MinimalShell>
  );
}
