import { MinimalShell } from "@/components/layout/minimal-shell";
import { ButtonLink } from "@/components/ui/button";
import { LogoMark } from "@/components/brand/logo";

export default function NotFound() {
  return (
    <MinimalShell>
      <div className="chunky-lg w-full max-w-lg rounded-[2rem] bg-paper p-8 text-center sm:p-10">
        <LogoMark className="mx-auto size-20 -rotate-6" />
        <h1 className="mt-6 text-4xl font-black tracking-[-0.05em]">Page not found</h1>
        <p className="mt-3 text-lg text-ink-soft">
          That link may be old, or this page isn&apos;t built yet. Try the questions instead.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/questions">Browse questions</ButtonLink>
          <ButtonLink href="/" variant="paper">
            Go home
          </ButtonLink>
        </div>
      </div>
    </MinimalShell>
  );
}
