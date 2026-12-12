import type { Metadata } from "next";
import { PageIntro } from "@/components/dashboard/panel";
import { ConversationInbox } from "@/components/dashboard/conversation-inbox";
import { getCategoryMap, getConversations, referenceNow } from "@/lib/data";

export const metadata: Metadata = { title: "Messages" };

export default async function AdminMessagesPage() {
  const [threads, categories] = await Promise.all([getConversations("admin"), getCategoryMap()]);
  return (
    <>
      <PageIntro
        eyebrow="Messages"
        title="All conversations"
        description="Every question thread, including staff-only notes between the team and mentors."
      />
      <div className="mt-8">
        <ConversationInbox threads={threads} viewer="admin" categories={categories} now={referenceNow.toISOString()} />
      </div>
    </>
  );
}
