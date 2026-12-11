import { ArrowBigUp, Check, Play, Radio } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

/**
 * Hero illustration of the core loop, built from plain HTML/CSS:
 * a question is asked (violet) → a mentor is chosen → a video answer arrives (cyan).
 * One staggered entrance; no JS, no images.
 */
const waveform = [6, 14, 9, 18, 12, 22, 10, 16, 8, 20, 13, 7, 17, 11, 19, 9, 15, 6, 12, 18, 10, 14];

const mentorChoices = [
  { name: "Rohan Mehta", role: "Engineer", accent: "cyan", picked: true },
  { name: "Mei Tanaka", role: "Data scientist", accent: "violet", picked: false },
  { name: "Amara Okafor", role: "Designer", accent: "amber", picked: false },
] as const;

export function HeroVisual() {
  return (
    <figure className="relative mx-auto w-full max-w-[34rem] lg:mx-0">
      <figcaption className="sr-only">
        Example: a student asks whether a computer science degree is still worth it, chooses a software engineer as
        mentor, and receives a video answer.
      </figcaption>

      <div aria-hidden="true" className="relative">
        {/* Thread line connecting the three steps */}
        <span className="absolute bottom-24 left-[2.15rem] top-16 w-px bg-[linear-gradient(to_bottom,var(--color-violet),var(--color-cyan))] opacity-40" />

        {/* 1. Question */}
        <div className="relative animate-rise rounded-[1.5rem] bg-white p-5 shadow-[var(--shadow-lift)] ring-1 ring-line sm:p-6">
          <div className="flex items-center gap-3">
            <Avatar name="Jordan Lee" accent="violet" size="sm" />
            <p className="text-sm text-ink-muted">
              <span className="font-semibold text-ink">Jordan</span> asked in Careers
            </p>
            <span className="ml-auto flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
              <ArrowBigUp className="size-3.5" />
              1.2k
            </span>
          </div>
          <p className="mt-4 font-display text-xl font-semibold leading-snug text-ink sm:text-[1.375rem]">
            Is a CS degree still worth it if AI can write most code?
          </p>
        </div>

        {/* 2. Choose a mentor */}
        <div
          className="relative ml-8 mt-4 animate-rise rounded-[1.25rem] bg-white/90 p-4 shadow-[var(--shadow-soft)] ring-1 ring-line backdrop-blur sm:ml-14"
          style={{ animationDelay: "180ms" }}
        >
          <p className="px-1 text-xs font-medium text-ink-subtle">Choose who answers</p>
          <ul className="mt-3 flex flex-col gap-2">
            {mentorChoices.map((mentor) => (
              <li
                key={mentor.name}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-2.5 py-2",
                  mentor.picked ? "bg-cloud ring-1 ring-violet/40" : "opacity-70",
                )}
              >
                <Avatar name={mentor.name} accent={mentor.accent} size="xs" />
                <span className="text-sm font-medium text-ink">{mentor.name}</span>
                <span className="text-xs text-ink-subtle">{mentor.role}</span>
                {mentor.picked ? (
                  <span className="ml-auto inline-flex size-5 items-center justify-center rounded-full bg-violet text-white">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>

        {/* 3. Video answer */}
        <div
          className="relative mt-4 animate-rise overflow-hidden rounded-[1.5rem] bg-midnight p-5 text-white shadow-[var(--shadow-lift)] sm:p-6"
          style={{ animationDelay: "360ms" }}
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex size-11 items-center justify-center rounded-full bg-cyan text-midnight">
              <Play className="ml-0.5 size-5 fill-current" />
            </span>
            <div>
              <p className="text-sm font-semibold">Rohan answered on video</p>
              <p className="text-xs text-white/60">6:52, reply in 5 hours</p>
            </div>
          </div>
          <div className="mt-5 flex h-6 items-center gap-[3px]">
            {waveform.map((height, index) => (
              <span
                key={index}
                className={cn("w-1.5 rounded-full", index < 9 ? "bg-cyan" : "bg-white/25")}
                style={{ height }}
              />
            ))}
          </div>
        </div>

        {/* Live tag */}
        <span
          className="absolute -top-3.5 right-6 hidden animate-rise items-center gap-1.5 rounded-full bg-amber px-3 py-1.5 text-xs font-semibold text-midnight shadow-[var(--shadow-soft)] sm:inline-flex"
          style={{ animationDelay: "560ms" }}
        >
          <Radio className="size-3.5" />
          Live AMA Tuesday
        </span>
      </div>
    </figure>
  );
}
