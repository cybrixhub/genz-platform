import { Container } from "@/components/ui/container";

const steps = [
  { title: "Ask your question", body: "In your own words, with your name or without it." },
  { title: "Pick a topic", body: "Eight areas, so it reaches the right people." },
  { title: "Choose a mentor", body: "Or let our team match you with one." },
  { title: "Get a video answer", body: "We review it, publish it and let you know." },
];

/** The site's one dark band: the four steps, in order. */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="bg-ink text-paper">
      <Container className="py-10 sm:py-14">
        <h2 id="how-title" className="text-2xl font-extrabold sm:text-[2rem]">
          How it works
        </h2>
        <ol className="mt-7 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="flex gap-3.5">
              <span
                aria-hidden="true"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-amber font-display text-base font-extrabold text-ink"
              >
                {index + 1}
              </span>
              <div>
                <h3 className="text-lg font-semibold leading-snug">{step.title}</h3>
                <p className="mt-0.5 text-[0.9375rem] leading-snug text-paper/75">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
