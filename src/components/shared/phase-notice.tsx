import { Hammer } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

/**
 * Honest placeholder for features that are designed but not built yet.
 * Lists what the screen will contain so stakeholders can review scope.
 */
export function PhaseNotice({
  phase,
  title,
  description,
  planned,
  backHref = "/",
  backLabel = "Back to home",
}: {
  phase: string;
  title: string;
  description: string;
  planned: string[];
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <div className="mx-auto w-full max-w-2xl rounded-[var(--radius-panel)] bg-white p-8 shadow-[var(--shadow-soft)] ring-1 ring-line sm:p-12">
      <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-700">
        <Hammer className="size-4" aria-hidden="true" />
        Planned for {phase}
      </span>
      <h2 className="mt-6 text-3xl font-semibold leading-tight text-ink">{title}</h2>
      <p className="mt-3 text-lg leading-relaxed text-ink-muted">{description}</p>

      <h3 className="mt-8 font-sans text-sm font-semibold tracking-normal text-ink">What this screen will include</h3>
      <ul className="mt-3 space-y-2.5">
        {planned.map((item) => (
          <li key={item} className="flex gap-3 text-[0.9375rem] text-ink-muted">
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-violet" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>

      <ButtonLink href={backHref} variant="secondary" className="mt-10">
        {backLabel}
      </ButtonLink>
    </div>
  );
}
