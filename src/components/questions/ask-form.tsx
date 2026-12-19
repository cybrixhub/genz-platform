"use client";

import { useActionState, useState } from "react";
import { CircleCheck } from "lucide-react";
import { askQuestion, type AskState } from "@/app/(site)/questions/ask/actions";
import { Field, FieldError, FormAlert, inputStyles } from "@/components/forms/field";
import { Button, ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface AskTopic {
  id: string;
  name: string;
  subtopics: { id: string; name: string }[];
}
export interface AskMentor {
  id: string;
  label: string;
}

const initial: AskState = {};

export function AskForm({ topics, mentors, defaultMentor = "" }: { topics: AskTopic[]; mentors: AskMentor[]; defaultMentor?: string }) {
  const [state, action, pending] = useActionState(askQuestion, initial);
  const [categoryId, setCategoryId] = useState("");
  const [title, setTitle] = useState("");
  const subtopics = topics.find((topic) => topic.id === categoryId)?.subtopics ?? [];

  if (state.code) {
    return (
      <div className="pop-lg mt-8 rounded-[1.75rem] bg-paper p-6 sm:p-8" role="status">
        <CircleCheck className="size-9 text-brand" aria-hidden="true" />
        <h2 className="mt-3 text-2xl font-extrabold">Your question is in</h2>
        <p className="mt-2 text-[1.0625rem] leading-relaxed text-ink-soft">
          Our team will review it and find the right mentor. Keep your Question ID to follow it.
        </p>
        <p className="mt-5 inline-block rounded-xl bg-amber px-4 py-2 font-display text-2xl font-extrabold tracking-[-0.03em]">
          {state.code}
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/" size="lg">
            Back to home
          </ButtonLink>
          <ButtonLink href="/questions" variant="paper" size="lg">
            Browse questions
          </ButtonLink>
        </div>
      </div>
    );
  }

  const error = (name: string) => state.fieldErrors?.[name];

  return (
    <form action={action} noValidate className="pop-lg mt-8 grid gap-6 rounded-[1.75rem] bg-paper p-6 sm:p-8">
      <FormAlert message={state.error} />

      <Field
        label="Your question"
        name="title"
        required
        maxLength={150}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Is it okay to have doubts about my religion?"
        hint={`${title.trim().length}/150. At least 15 characters.`}
        error={error("title")}
      />

      <div>
        <label htmlFor="body" className="block text-[0.9375rem] font-semibold">
          Details (optional)
        </label>
        <textarea
          id="body"
          name="body"
          defaultValue={state.values?.body}
          rows={5}
          maxLength={5000}
          aria-invalid={error("body") ? true : undefined}
          aria-describedby="body-hint"
          className={cn(inputStyles, "mt-1.5 resize-y")}
        />
        <p id="body-hint" className="mt-1.5 text-sm text-ink-muted">
          Some background helps the mentor answer you properly.
        </p>
        <FieldError id="body-error" message={error("body")} />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Topic" name="categoryId" error={error("categoryId")}>
          <select
            id="categoryId"
            name="categoryId"
            required
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            aria-invalid={error("categoryId") ? true : undefined}
            className={inputStyles}
          >
            <option value="">Choose a topic</option>
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Subtopic" name="subcategoryId" error={error("subcategoryId")}>
          <select
            id="subcategoryId"
            name="subcategoryId"
            required
            key={categoryId}
            defaultValue={state.values?.categoryId === categoryId ? state.values?.subcategoryId : ""}
            disabled={!categoryId}
            aria-invalid={error("subcategoryId") ? true : undefined}
            className={cn(inputStyles, "disabled:cursor-not-allowed disabled:bg-cloud")}
          >
            <option value="">{categoryId ? "Choose a subtopic" : "Pick a topic first"}</option>
            {subtopics.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field
        label="Preferred mentor (optional)"
        name="mentorId"
        hint={mentors.length ? "Our team assigns the final mentor." : "Mentors are being added. Our team will match you."}
        error={error("mentorId")}
      >
        <select id="mentorId" name="mentorId" defaultValue={state.values?.mentorId ?? defaultMentor} disabled={!mentors.length} className={cn(inputStyles, "disabled:bg-cloud")}>
          <option value="">Let the team choose</option>
          {mentors.map((mentor) => (
            <option key={mentor.id} value={mentor.id}>
              {mentor.label}
            </option>
          ))}
        </select>
      </Field>

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-brand-soft p-4 has-focus-visible:outline-2 has-focus-visible:outline-brand">
        <input type="checkbox" name="anonymous" defaultChecked={state.values?.anonymous === "on"} className="mt-1 size-5 shrink-0 accent-brand" />
        <span>
          <span className="block font-semibold">Ask anonymously</span>
          <span className="mt-0.5 block text-[0.9375rem] leading-snug text-ink-soft">
            Your name and handle are hidden from everyone, including mentors and our team.
          </span>
        </span>
      </label>

      <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto sm:justify-self-start">
        {pending ? "Sending…" : "Send question"}
      </Button>
    </form>
  );
}
