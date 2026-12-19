import type { Metadata } from "next";
import { MessagesPage } from "@/components/dashboard/messages-page";

export const metadata: Metadata = { title: "Messages" };

export default function MemberMessagesPage({ searchParams }: PageProps<"/dashboard/messages">) {
  return <MessagesPage kind="asker" searchParams={searchParams} />;
}
