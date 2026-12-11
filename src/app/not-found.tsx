import { MinimalShell } from "@/components/layout/minimal-shell";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <MinimalShell>
      <div className="max-w-lg text-center">
        <p className="font-display text-7xl font-semibold tracking-tighter text-violet">404</p>
        <h1 className="mt-4 text-3xl font-semibold text-ink">This page doesn&apos;t exist</h1>
        <p className="mt-3 text-lg text-ink-muted">
          The link may be old, or the page hasn&apos;t been built yet. Try browsing questions instead.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <ButtonLink href="/questions">Browse questions</ButtonLink>
          <ButtonLink href="/" variant="secondary">
            Go home
          </ButtonLink>
        </div>
      </div>
    </MinimalShell>
  );
}
