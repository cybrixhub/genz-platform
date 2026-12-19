import { PageIntro } from "@/components/dashboard/panel";
import { ConversationInbox, type InboxMentor } from "@/components/dashboard/conversation-inbox";
import { requireRole, ADMIN_ROLES, type Role } from "@/lib/auth";
import { getCategoryMap, getMentors } from "@/lib/data";
import { getConversations } from "@/lib/data/conversations";
import { requestNow } from "@/lib/data/member";
import type { ConversationViewer } from "@/types";

const setup: Record<ConversationViewer, { path: string; allowed: Role[] | "any"; description: string }> = {
  asker: {
    path: "/dashboard/messages",
    allowed: "any",
    description: "Talk to the team and the mentor answering your question. If you asked anonymously, they never see your name.",
  },
  mentor: {
    path: "/mentor/messages",
    allowed: ["mentor"],
    description: "Ask askers for clarification and coordinate with the review team. You only see questions assigned to you.",
  },
  admin: {
    path: "/admin/messages",
    allowed: [...ADMIN_ROLES],
    description: "Every question thread, with staff-only notes. Anonymous askers stay anonymous here too.",
  },
};

/** Shared body of the three Messages pages. Place inside <Suspense>: it reads the session. */
export async function MessagesPage({ kind, searchParams }: { kind: ConversationViewer; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { path, allowed, description } = setup[kind];
  const viewer = await requireRole(allowed, path);
  const [threads, categories, now, params, mentors] = await Promise.all([
    getConversations(viewer, kind),
    getCategoryMap(),
    requestNow(),
    searchParams,
    kind === "asker" ? getMentors() : Promise.resolve([]),
  ]);
  const open = typeof params.q === "string" ? params.q : undefined;
  const pickable: InboxMentor[] = mentors.map((m) => ({
    id: m.id,
    slug: m.slug,
    name: m.name,
    title: m.title,
    tone: m.tone,
    avatarUrl: m.avatarUrl,
    expertise: m.expertise,
    topics: m.categorySlugs.map((slug) => categories[slug]?.name ?? slug),
  }));

  return (
    <>
      <PageIntro title="Messages" description={description} />
      <div className="mt-5">
        <ConversationInbox
          threads={threads}
          viewer={kind}
          categories={categories}
          now={now.toISOString()}
          initialOpenId={open}
          mentors={pickable}
        />
      </div>
    </>
  );
}
