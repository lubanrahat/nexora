import { auth } from "@clerk/nextjs/server"
import { and, asc, eq } from "drizzle-orm"

import { db } from "@/lib/db"
import { bots, chatMembers, chats } from "@/lib/db/schema"

export type ChatBot = {
  id: string
  name: string
  job: string
  instructions: string | null
  avatar: string
}

export type ChatDetails = {
  id: string
  name: string
  avatar: string
  bot: ChatBot | null
}

export async function getChatById(chatId: string): Promise<ChatDetails | null> {
  const { userId } = await auth.protect()

  const [chat] = await db
    .select({
      id: chats.id,
      chatName: chats.name,
      botId: bots.id,
      botName: bots.name,
      botJob: bots.job,
      botInstructions: bots.instructions,
      botAvatar: bots.avatar,
    })
    .from(chats)
    .leftJoin(chatMembers, eq(chatMembers.chatId, chats.id))
    .leftJoin(
      bots,
      and(eq(bots.id, chatMembers.botId), eq(bots.userId, userId))
    )
    .where(and(eq(chats.id, chatId), eq(chats.userId, userId)))
    .orderBy(asc(chatMembers.joinedAt), asc(bots.createdAt), asc(bots.id))
    .limit(1)

  if (!chat) {
    return null
  }

  return {
    id: chat.id,
    name: chat.botName ?? chat.chatName ?? "New chat",
    avatar: chat.botAvatar ?? chat.id,
    bot: chat.botId
      ? {
          id: chat.botId,
          name: chat.botName ?? "New chat",
          job: chat.botJob ?? "",
          instructions: chat.botInstructions,
          avatar: chat.botAvatar ?? chat.id,
        }
      : null,
  }
}
