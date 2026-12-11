import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <header className="relative overflow-hidden border-b border-line">
      <div
        aria-hidden="true"
        className="bg-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      <Container className="relative py-16 sm:py-20">
        <h1 className="max-w-3xl text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-ink">
          {title}
        </h1>
        {description ? <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-muted">{description}</p> : null}
        {children}
      </Container>
    </header>
  );
}
