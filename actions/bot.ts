"use server"

import { auth } from "@clerk/nextjs/server"
import { revalidatePath } from "next/cache"

import { db } from "@/lib/db"
import { bots, chatMembers, chats } from "@/lib/db/schema"
import { createBotSchema } from "@/lib/validations/bot"

export async function createBot(input: unknown) {
  // Server Actions are public endpoints: the owner always comes from the
  // verified session, never from the client.
  const { userId } = await auth.protect()

  const parsed = createBotSchema.safeParse(input)

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Those bot details aren't valid.",
    }
  }

  // A bot is useless without somewhere to talk to it, so the bot, its direct
  // chat and the membership that joins them are written together or not at all.
  const { bot, chat } = await db.transaction(async (tx) => {
    const [bot] = await tx
      .insert(bots)
      .values({
        userId,
        name: parsed.data.name,
        avatar: parsed.data.avatar,
        job: parsed.data.job,
        instructions: parsed.data.instructions || null,
      })
      .returning()

    const [chat] = await tx
      .insert(chats)
      .values({ userId, kind: "direct" })
      .returning()

    await tx.insert(chatMembers).values({ chatId: chat.id, botId: bot.id })

    return { bot, chat }
  })

  revalidatePath("/(dashboard)", "layout")

  return { bot, chat }
}
