import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { LogoMark } from "@/components/brand/logo";

export function ClosingCta() {
  return (
    <section aria-labelledby="cta-title" className="pb-16 pt-4 sm:pb-24">
      <Container>
        <div className="chunky-lg relative overflow-hidden rounded-[2.25rem] bg-violet px-6 py-14 text-paper sm:px-12 sm:py-20">
          <LogoMark className="pointer-events-none absolute -bottom-6 -right-4 size-48 rotate-12 sm:size-64" />
          <div className="relative max-w-2xl">
            <h2 className="text-[clamp(2.25rem,6vw,4.5rem)] font-black leading-[0.95] tracking-[-0.05em]" id="cta-title">
              Got a question you can&apos;t ask anywhere else?
            </h2>
            <p className="mt-6 max-w-lg text-lg font-medium leading-relaxed text-paper/85">
              Ask it here. Anonymously if you want. A mentor who knows the subject will answer.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:gap-4">
              <ButtonLink href="/questions/ask" size="lg" variant="amber">
                Ask a Question
              </ButtonLink>
              <ButtonLink href="/topics" size="lg" variant="paper">
                Explore Topics
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
