import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";

export function PageHeader({
  title,
  description,
  sticker,
  children,
}: {
  title: string;
  description?: string;
  sticker?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="bg-grid border-b-[3px] border-ink">
      <Container className="py-14 sm:py-20">
        {sticker ? <div className="mb-6">{sticker}</div> : null}
        <h1 className="max-w-4xl text-[clamp(2.4rem,6.5vw,5rem)] font-black leading-[0.93] tracking-[-0.05em] text-ink">
          {title}
        </h1>
        {description ? (
          <p className="mt-6 max-w-2xl text-lg font-medium leading-relaxed text-ink-soft">{description}</p>
        ) : null}
        {children}
      </Container>
    </header>
  );
}
