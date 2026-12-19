import Link from "next/link";
import { SendHorizontal } from "lucide-react";
import type { Testimonial } from "@/types";
import { Container } from "@/components/ui/container";
import { Avatar } from "@/components/ui/avatar";

/** What askers say, as messages, ending in the message box you would type into. */
export function Closing({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <section aria-labelledby="closing-title" className="border-t-2 border-ink bg-brand py-12 text-ink sm:py-20">
      <Container>
        <div className="mx-auto max-w-2xl">
          <h2 id="closing-title" className="text-3xl font-extrabold leading-tight text-paper sm:text-[2.6rem]">
            {testimonials.length ? "From people who asked" : "Your question could be next"}
          </h2>
          <ul className="mt-6 grid gap-4 empty:hidden">
            {testimonials.map((t) => (
              <li key={t.id} className="flex items-start gap-2.5">
                <Avatar name={t.name === "Anonymous" ? null : t.name.split(",")[0]} tone={t.tone} size="xs" />
                <figure className="bubble-in min-w-0 px-4 py-3">
                  <figcaption className="text-sm">
                    <span className="font-semibold text-brand">{t.name}</span>{" "}
                    <span className="text-ink-muted">{t.detail}</span>
                  </figcaption>
                  <blockquote className="mt-1 leading-relaxed">{t.quote}</blockquote>
                </figure>
              </li>
            ))}
          </ul>
          <Link
            href="/questions/ask"
            className="pop-lg group mt-10 flex items-center gap-3 rounded-full bg-paper py-2 pl-6 pr-2 text-lg text-ink-muted"
          >
            <span className="min-w-0 flex-1">What&apos;s your question?</span>
            <span className="inline-flex h-12 items-center gap-2 rounded-full bg-amber px-5 font-semibold text-ink transition-transform group-hover:-rotate-3">
              Ask
              <SendHorizontal className="size-4" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </Container>
    </section>
  );
}
