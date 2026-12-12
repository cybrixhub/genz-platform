import type { Testimonial } from "@/types";
import { toneSoft } from "@/lib/tones";
import { cn } from "@/lib/utils";

export function TestimonialCard({ testimonial, tilt = 0 }: { testimonial: Testimonial; tilt?: number }) {
  return (
    <figure
      style={{ rotate: `${tilt}deg` }}
      className={cn("chunky flex h-full flex-col rounded-[1.75rem] p-6 sm:p-7", toneSoft[testimonial.tone])}
    >
      <span aria-hidden="true" className="font-display text-6xl font-black leading-none text-ink">
        “
      </span>
      <blockquote className="mt-1 flex-1 text-lg font-semibold leading-snug">{testimonial.quote}</blockquote>
      <figcaption className="mt-6 border-t-2 border-ink pt-4 text-sm">
        <span className="font-display font-extrabold">{testimonial.name}</span>
        <span className="block text-ink-muted">{testimonial.detail}</span>
      </figcaption>
    </figure>
  );
}
