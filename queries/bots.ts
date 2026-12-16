import { auth } from "@clerk/nextjs/server"
import { formatDistanceToNowStrict } from "date-fns"
import { and, asc, desc, eq } from "drizzle-orm"

import { db } from "@/lib/db"
import { bots, chatMembers, chats } from "@/lib/db/schema"

export type SidebarChat = {
  id: string
  name: string
  avatar: string
  lastMessagePreview: string | null
  lastMessageDistance: string
}

export async function getChats(): Promise<SidebarChat[]> {
  const { userId } = await auth.protect()

  const rows = await db
    .select({
      id: chats.id,
      chatName: chats.name,
      lastMessagePreview: chats.lastMessagePreview,
      lastMessageAt: chats.lastMessageAt,
      botName: bots.name,
      botAvatar: bots.avatar,
    })
    .from(chats)
    .leftJoin(chatMembers, eq(chatMembers.chatId, chats.id))
    .leftJoin(
      bots,
      and(eq(bots.id, chatMembers.botId), eq(bots.userId, userId))
    )
    .where(eq(chats.userId, userId))
    .orderBy(
      desc(chats.lastMessageAt),
      desc(chats.createdAt),
      asc(chatMembers.joinedAt),
      asc(bots.createdAt),
      asc(bots.id)
    )

  const chatMap = new Map<string, SidebarChat>()

  for (const row of rows) {
    if (chatMap.has(row.id)) {
      continue
    }

    chatMap.set(row.id, {
      id: row.id,
      name: row.chatName ?? row.botName ?? "New chat",
      avatar: row.botAvatar ?? row.id,
      lastMessagePreview: row.lastMessagePreview,
      lastMessageDistance: formatDistanceToNowStrict(row.lastMessageAt),
    })
  }

  return Array.from(chatMap.values())
}
