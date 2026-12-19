import { Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

/**
 * Honest placeholder for screens that are designed but not built yet.
 * Lists what the screen will contain, taken from the requirements document.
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
    <div className="card w-full max-w-xl rounded-2xl bg-paper p-6 sm:p-9">
      <h1 className="text-[1.75rem] font-bold leading-tight sm:text-3xl">{title}</h1>
      <p className="mt-3 text-lg leading-relaxed text-ink-soft">{description}</p>
      <h2 className="mt-7 text-base font-semibold">Coming with {phase}</h2>
      <ul className="mt-3 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
        {planned.map((item) => (
          <li key={item} className="flex gap-2 text-[0.9375rem] leading-snug">
            <Check className="mt-px size-[1.125rem] shrink-0 text-brand" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
      <ButtonLink href={backHref} variant="paper" className="mt-8">
        {backLabel}
      </ButtonLink>
    </div>
  );
}
