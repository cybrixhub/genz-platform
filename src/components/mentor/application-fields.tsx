"use client";

import { useState } from "react";
import type { Category } from "@/types";
import { Field, FieldError, inputStyles } from "@/components/forms/field";
import { SOCIAL_FIELDS } from "@/lib/validation/mentor-application";
import { cn } from "@/lib/utils";

/**
 * The mentor application questions, shared by sign-up ("Apply as a mentor") and the
 * member dashboard. Plain named inputs: the surrounding <form> sends them.
 */
export function MentorApplicationFields({
  categories,
  values,
  errors,
}: {
  categories: Category[];
  values?: Record<string, string>;
  errors?: Record<string, string>;
}) {
  const [picked, setPicked] = useState<string[]>(() => (values?.categoryIds ? values.categoryIds.split(",").filter(Boolean) : []));
  const [statement, setStatement] = useState(values?.statement ?? "");

  return (
    <div className="grid gap-5">
      <Field
        label="Professional title or expertise"
        name="title"
        defaultValue={values?.title}
        maxLength={80}
        required
        placeholder="Clinical psychologist"
        error={errors?.title}
      />
      <Field
        label="Qualifications"
        name="qualifications"
        defaultValue={values?.qualifications}
        maxLength={300}
        required
        placeholder="M.Phil Psychology, 8 years of youth counselling"
        hint="Degrees, training and experience. The review team checks these."
        error={errors?.qualifications}
      />
      <Field
        label="Introduction"
        name="statement"
        error={errors?.statement}
        hint={
          <span className="flex justify-between gap-3">
            <span>Who you are and how you&apos;d help young people. Shown on your profile if approved.</span>
            <span className={cn("shrink-0 tabular-nums", statement.trim().length < 100 && "text-rose-deep")}>
              {statement.trim().length}/100+
            </span>
          </span>
        }
      >
        <textarea
          id="statement"
          name="statement"
          value={statement}
          onChange={(e) => setStatement(e.target.value)}
          rows={5}
          maxLength={2000}
          required
          aria-invalid={errors?.statement ? true : undefined}
          aria-describedby={["statement-hint", errors?.statement && "statement-error"].filter(Boolean).join(" ")}
          className={cn(inputStyles, "min-h-32")}
        />
      </Field>

      <fieldset aria-describedby={errors?.categoryIds ? "categoryIds-error" : undefined}>
        <legend className="text-[0.9375rem] font-semibold">Topics you can answer</legend>
        <p className="mt-0.5 text-sm text-ink-muted">Pick up to three.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {categories.map((c) => {
            const on = picked.includes(c.id);
            return (
              <label
                key={c.id}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-sm font-medium transition-colors",
                  on ? "border-ink bg-ink text-paper" : "border-line-strong bg-paper hover:border-ink",
                  !on && picked.length >= 3 && "cursor-not-allowed opacity-50",
                )}
              >
                <input
                  type="checkbox"
                  name="categoryIds"
                  value={c.id}
                  checked={on}
                  disabled={!on && picked.length >= 3}
                  onChange={(e) => setPicked((p) => (e.target.checked ? [...p, c.id] : p.filter((id) => id !== c.id)))}
                  className="sr-only"
                />
                {c.shortName}
              </label>
            );
          })}
        </div>
        <FieldError id="categoryIds-error" message={errors?.categoryIds} />
      </fieldset>

      <fieldset aria-describedby={errors?.links ? "links-error" : undefined}>
        <legend className="text-[0.9375rem] font-semibold">Where we can see your work</legend>
        <p className="mt-0.5 text-sm text-ink-muted">At least one link. Full links starting with https://</p>
        <div className="mt-3 grid gap-3">
          {SOCIAL_FIELDS.map((s) => (
            <div key={s.name} className="grid gap-1 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:items-center sm:gap-3">
              <label htmlFor={s.name} className="text-sm font-medium">
                {s.label}
              </label>
              <div>
                <input
                  id={s.name}
                  name={s.name}
                  type="url"
                  inputMode="url"
                  defaultValue={values?.[s.name]}
                  placeholder={s.placeholder}
                  maxLength={300}
                  aria-invalid={errors?.[s.name] ? true : undefined}
                  aria-describedby={errors?.[s.name] ? `${s.name}-error` : undefined}
                  className={cn(inputStyles, "py-2.5 text-[0.9375rem]")}
                />
                <FieldError id={`${s.name}-error`} message={errors?.[s.name]} />
              </div>
            </div>
          ))}
        </div>
        <FieldError id="links-error" message={errors?.links} />
      </fieldset>
    </div>
  );
}
