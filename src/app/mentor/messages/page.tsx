import type { Metadata } from "next";
import { PageIntro } from "@/components/dashboard/panel";
import { ConversationInbox } from "@/components/dashboard/conversation-inbox";
import { getCategoryMap, getConversations, referenceNow } from "@/lib/data";

export const metadata: Metadata = { title: "Messages" };

export default async function MentorMessagesPage() {
  const [threads, categories] = await Promise.all([getConversations("mentor"), getCategoryMap()]);
  return (
    <>
      <PageIntro
        eyebrow="Messages"
        title="Conversations"
        description="Ask askers for clarification and coordinate with the review team. You only see questions assigned to you."
      />
      <div className="mt-8">
        <ConversationInbox threads={threads} viewer="mentor" categories={categories} now={referenceNow.toISOString()} />
      </div>
    </>
  );
}
