import type { Metadata } from "next";
import { MessagesPage } from "@/components/dashboard/messages-page";

export const metadata: Metadata = { title: "Messages" };

export default function AdminMessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  return <MessagesPage kind="admin" searchParams={searchParams} />;
}
