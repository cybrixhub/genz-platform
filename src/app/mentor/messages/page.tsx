import type { Metadata } from "next";
import { MessagesPage } from "@/components/dashboard/messages-page";

export const metadata: Metadata = { title: "Messages" };

export default function MentorMessagesPage({ searchParams }: PageProps<"/mentor/messages">) {
  return <MessagesPage kind="mentor" searchParams={searchParams} />;
}
