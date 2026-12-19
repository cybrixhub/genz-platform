import type { ReactNode } from "react";

/** The panel every account screen sits in. */
export function AuthCard({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <div className="pop-lg w-full max-w-md rounded-[1.75rem] bg-paper p-6 sm:p-9">
      <h1 className="text-[1.75rem] font-extrabold leading-tight sm:text-[2rem]">{title}</h1>
      {intro ? <p className="mt-2.5 text-[1.0625rem] leading-relaxed text-ink-soft">{intro}</p> : null}
      {children}
    </div>
  );
}

export function AuthCardSkeleton() {
  return <div className="pop-lg h-[30rem] w-full max-w-md rounded-[1.75rem] bg-paper" aria-hidden="true" />;
}
