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
    <header className="border-b border-line bg-paper">
      <Container className="py-8 sm:py-12">
        <h1 className="max-w-3xl text-3xl font-bold leading-tight sm:text-[2.75rem]">{title}</h1>
        {description ? <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">{description}</p> : null}
        {children}
      </Container>
    </header>
  );
}
