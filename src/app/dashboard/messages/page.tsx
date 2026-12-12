import type { Metadata } from "next";
import { PageIntro } from "@/components/dashboard/panel";
import { ConversationInbox } from "@/components/dashboard/conversation-inbox";
import { getCategoryMap, getConversations, referenceNow } from "@/lib/data";

export const metadata: Metadata = { title: "Messages" };

export default async function MemberMessagesPage() {
  const [threads, categories] = await Promise.all([getConversations("asker"), getCategoryMap()]);
  return (
    <>
      <PageIntro
        eyebrow="Messages"
        title="Messages about your questions"
        description="Talk to the mentor answering your question. If you asked anonymously, they never see your name."
      />
      <div className="mt-8">
        <ConversationInbox threads={threads} viewer="asker" categories={categories} now={referenceNow.toISOString()} />
      </div>
    </>
  );
}
