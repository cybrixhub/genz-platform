import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { LogoMark } from "@/components/brand/logo";

export function ClosingCta() {
  return (
    <section aria-labelledby="cta-title" className="pb-20 sm:pb-28">
      <Container>
        <div className="relative overflow-hidden rounded-[var(--radius-panel)] bg-midnight px-6 py-16 sm:px-14 sm:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-48 -right-24 size-[36rem] rounded-full bg-[radial-gradient(closest-side,rgb(101_88_245/0.45),rgb(53_182_201/0.15),transparent)]"
          />
          <LogoMark className="pointer-events-none absolute right-10 top-10 hidden size-24 opacity-90 md:block" />

          <div className="relative max-w-2xl">
            <h2
              id="cta-title"
              className="text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-white"
            >
              Ask the question you&apos;ve been sitting on.
            </h2>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/70">
              It&apos;s free to ask. Someone who has been there is ready to help you think it through.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/questions/ask" size="lg">
                Ask a question
              </ButtonLink>
              <ButtonLink href="/register" size="lg" variant="light">
                Become a mentor
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
