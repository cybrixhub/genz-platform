import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { EyeOff } from "lucide-react";
import { getViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { AskForm, type AskTopic, type AskMentor } from "@/components/questions/ask-form";

export const metadata: Metadata = {
  title: "Ask a Question",
  robots: { index: false },
};

export default function AskQuestionPage({ searchParams }: PageProps<"/questions/ask">) {
  return (
    <Container className="py-8 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-[clamp(2rem,5vw,2.75rem)] font-extrabold leading-[1.05]">Ask your question</h1>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          Write it the way you&apos;d text a friend. Our team reads it, then a mentor who knows the subject answers on
          video.
        </p>
        <p className="mt-3 flex items-center gap-2 text-[0.9375rem] text-ink-muted">
          <EyeOff className="size-4 shrink-0" aria-hidden="true" />
          Ask anonymously and your name is never shown, not even to mentors or our team.
        </p>
        <Suspense fallback={<div className="pop-lg mt-8 h-[36rem] rounded-[1.75rem] bg-paper" aria-hidden="true" />}>
          <AskContent searchParams={searchParams} />
        </Suspense>
      </div>
    </Container>
  );
}

async function AskContent({ searchParams }: { searchParams: PageProps<"/questions/ask">["searchParams"] }) {
  const [viewer, params] = await Promise.all([getViewer(), searchParams]);
  const preferred = typeof params.mentor === "string" ? params.mentor : "";
  const next = preferred ? `/questions/ask?mentor=${encodeURIComponent(preferred)}` : "/questions/ask";

  if (!viewer) {
    return (
      <div className="pop-lg mt-8 rounded-[1.75rem] bg-paper p-6 sm:p-8">
        <h2 className="text-xl font-extrabold">Log in to ask</h2>
        <p className="mt-2 text-[1.0625rem] leading-relaxed text-ink-soft">
          Your question is linked to your account so you can follow its status and hear when the answer is out.
          Anonymous questions stay anonymous.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={`/register?next=${encodeURIComponent(next)}`} size="lg">
            Create account
          </ButtonLink>
          <ButtonLink href={`/login?next=${encodeURIComponent(next)}`} variant="paper" size="lg">
            Log in
          </ButtonLink>
        </div>
      </div>
    );
  }

  if (!viewer.onboarded) redirect(`/welcome?next=${encodeURIComponent(next)}`);

  const supabase = await createClient();
  const [{ data: categories }, { data: mentors }] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, sort_order, subcategories(id, name, sort_order)")
      .order("sort_order"),
    supabase.from("mentor_profiles").select("profile_id, title, profiles!mentor_profiles_profile_id_fkey(display_name)").eq("is_listed", true),
  ]);

  const topics: AskTopic[] = (categories ?? []).map((category) => ({
    id: category.id,
    name: category.name,
    subtopics: [...category.subcategories]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((sub) => ({ id: sub.id, name: sub.name })),
  }));
  const mentorOptions: AskMentor[] = (mentors ?? []).map((mentor) => ({
    id: mentor.profile_id,
    label: `${mentor.profiles?.display_name ?? "Mentor"}, ${mentor.title}`,
  }));

  // Only preselect a mentor who is actually listed.
  const defaultMentor = mentorOptions.some((m) => m.id === preferred) ? preferred : "";
  return <AskForm topics={topics} mentors={mentorOptions} defaultMentor={defaultMentor} />;
}
