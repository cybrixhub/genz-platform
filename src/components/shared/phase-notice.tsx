import { Hammer } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Sticker } from "@/components/ui/chip";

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
    <div className="chunky-lg w-full max-w-2xl rounded-[2rem] bg-paper p-7 sm:p-10">
      <Sticker tone="amber" tilt={-3}>
        <Hammer className="size-4" strokeWidth={2.75} aria-hidden="true" />
        Coming in {phase}
      </Sticker>
      <h2 className="mt-7 text-3xl font-black leading-[1.02] tracking-[-0.045em] sm:text-4xl">{title}</h2>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">{description}</p>

      <h3 className="mt-8 font-display text-sm font-extrabold">What you&apos;ll get here</h3>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {planned.map((item) => (
          <li key={item} className="rounded-xl border-2 border-ink bg-cloud px-3 py-2 text-sm font-semibold">
            {item}
          </li>
        ))}
      </ul>

      <ButtonLink href={backHref} variant="paper" className="mt-10">
        {backLabel}
      </ButtonLink>
    </div>
  );
}
