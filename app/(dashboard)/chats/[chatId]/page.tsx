import { notFound } from "next/navigation"

import { ChatHeader } from "@/components/chat-header"
import { getChatById } from "@/chats/queries"

export default async function ChatPage({
  params,
}: {
  params: Promise<{ chatId: string }>
}) {
  const { chatId } = await params
  const chat = await getChatById(chatId)

  if (!chat) {
    notFound()
  }

  return (
    <>
      <ChatHeader chat={chat} />
      <p>{chatId}</p>
    </>
  )
}
