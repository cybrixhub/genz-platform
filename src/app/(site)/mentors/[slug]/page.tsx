import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BadgeCheck, MessageCircle } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Avatar } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { ButtonLink } from "@/components/ui/button";
import { VideoCard } from "@/components/cards/video-card";
import { FollowButton } from "@/components/shared/follow-button";
import { getViewer } from "@/lib/auth";
import { getCategoryMap, getMentorBySlug, getMentorVideos } from "@/lib/data";
import { getMemberRelations } from "@/lib/data/member";

export async function generateMetadata({ params }: PageProps<"/mentors/[slug]">): Promise<Metadata> {
  const mentor = await getMentorBySlug((await params).slug);
  return mentor ? { title: mentor.name, description: mentor.intro || mentor.title } : { title: "Mentor not found" };
}

export default function MentorProfilePage({ params }: PageProps<"/mentors/[slug]">) {
  return (
    <Suspense fallback={<Container className="py-10"><div className="h-96 rounded-2xl bg-cloud" aria-hidden="true" /></Container>}>
      <MentorProfile params={params} />
    </Suspense>
  );
}

async function MentorProfile({ params }: { params: PageProps<"/mentors/[slug]">["params"] }) {
  const { slug } = await params;
  const mentor = await getMentorBySlug(slug);
  if (!mentor) notFound();
  const [videos, categories] = await Promise.all([getMentorVideos(mentor.id), getCategoryMap()]);

  return (
    <>
      <header className="border-b border-line bg-paper">
        <Container className="py-8 sm:py-12">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <Avatar name={mentor.name} tone={mentor.tone} size="lg" src={mentor.avatarUrl} />
            <div className="min-w-0 flex-1">
              <h1 className="flex flex-wrap items-center gap-2 text-3xl font-bold leading-tight sm:text-[2.5rem]">
                {mentor.name}
                {mentor.verified ? <BadgeCheck className="size-7 text-brand" aria-label="Verified by Ask GenZ" /> : null}
              </h1>
              <p className="mt-1 text-lg font-semibold text-ink-muted">{mentor.title}</p>
              {mentor.intro ? <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">{mentor.intro}</p> : null}
              {mentor.qualifications ? <p className="mt-3 max-w-2xl font-semibold">{mentor.qualifications}</p> : null}
              <ul className="mt-5 flex flex-wrap gap-2">
                {mentor.categorySlugs.map((s) =>
                  categories[s] ? (
                    <li key={s}>
                      <Chip tone={categories[s].tone}>{categories[s].name}</Chip>
                    </li>
                  ) : null,
                )}
                {mentor.expertise.map((item) => (
                  <li key={item}>
                    <Chip>{item}</Chip>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap items-start gap-3">
                <Suspense fallback={<span className="inline-block h-11 w-28 rounded-full bg-cloud" aria-hidden="true" />}>
                  <Follow mentorId={mentor.id} slug={mentor.slug} name={mentor.name} />
                </Suspense>
                <ButtonLink href={`/questions/ask?mentor=${mentor.id}`} variant="paper">
                  <MessageCircle className="size-4" aria-hidden="true" />
                  Ask {mentor.name.split(" ")[0]}
                </ButtonLink>
              </div>
            </div>
          </div>
        </Container>
      </header>

      <Container className="py-8 sm:py-12">
        <h2 className="text-2xl font-bold">
          Video answers <span className="text-ink-muted">({videos.length})</span>
        </h2>
        {videos.length ? (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {videos.map((video) => (
              <li key={video.id}>
                <VideoCard video={video} category={categories[video.categorySlug]} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 max-w-xl rounded-2xl bg-cloud p-6 text-ink-soft">
            No published answers yet. Ask a question and {mentor.name.split(" ")[0]} may be the one who answers it.
          </p>
        )}
      </Container>
    </>
  );
}

async function Follow({ mentorId, slug, name }: { mentorId: string; slug: string; name: string }) {
  const viewer = await getViewer();
  if (viewer?.id === mentorId) return null;
  const following = viewer ? (await getMemberRelations(viewer.id)).followedMentorIds.has(mentorId) : false;
  return <FollowButton mentorId={mentorId} mentorSlug={slug} following={following} signedIn={Boolean(viewer)} name={name} />;
}
