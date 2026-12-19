import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export const inputStyles =
  "block w-full rounded-xl border-2 border-line-strong bg-paper px-4 py-3 text-base text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none aria-[invalid=true]:border-rose-deep";

/** A labelled input with its hint and error underneath. */
export function Field({
  label,
  name,
  hint,
  error,
  className,
  children,
  ...props
}: {
  label: string;
  name: string;
  hint?: ReactNode;
  error?: string;
  children?: ReactNode;
} & Omit<ComponentProps<"input">, "name">) {
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={name} className="block text-[0.9375rem] font-semibold">
        {label}
      </label>
      <div className="mt-1.5">
        {children ?? (
          <input
            id={name}
            name={name}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={inputStyles}
            {...props}
          />
        )}
      </div>
      {hint ? (
        <p id={`${name}-hint`} className="mt-1.5 text-sm text-ink-muted">
          {hint}
        </p>
      ) : null}
      <FieldError id={`${name}-error`} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-sm font-medium text-rose-deep">
      {message}
    </p>
  );
}

/** A problem with the whole form, read out as soon as it appears. */
export function FormAlert({ message, className }: { message?: string; className?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className={cn("rounded-xl bg-rose-tint px-4 py-3 text-[0.9375rem] font-medium text-ink", className)}>
      {message}
    </p>
  );
}
