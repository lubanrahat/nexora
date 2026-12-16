"use server"

import { auth } from "@clerk/nextjs/server"
import { revalidatePath } from "next/cache"
import { and, eq, inArray } from "drizzle-orm"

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
      error:
        parsed.error.issues[0]?.message ?? "Those bot details aren't valid.",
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

export async function updateBot(botId: string, input: unknown) {
  const { userId } = await auth.protect()

  const parsed = createBotSchema.safeParse(input)

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Those bot details aren't valid.",
    }
  }

  const [bot] = await db
    .update(bots)
    .set({
      name: parsed.data.name,
      job: parsed.data.job,
      avatar: parsed.data.avatar,
      instructions: parsed.data.instructions || null,
    })
    .where(and(eq(bots.id, botId), eq(bots.userId, userId)))
    .returning({
      id: bots.id,
      name: bots.name,
      job: bots.job,
      instructions: bots.instructions,
      avatar: bots.avatar,
    })

  if (!bot) {
    return { error: "That bot could not be found." }
  }

  revalidatePath("/(dashboard)", "layout")

  return { bot }
}

export async function deleteBot(botId: string) {
  const { userId } = await auth.protect()

  const bot = await db.transaction(async (tx) => {
    const [existingBot] = await tx
      .select({ id: bots.id })
      .from(bots)
      .where(and(eq(bots.id, botId), eq(bots.userId, userId)))
      .limit(1)

    if (!existingBot) {
      return null
    }

    const directChats = await tx
      .select({ id: chats.id })
      .from(chats)
      .innerJoin(chatMembers, eq(chatMembers.chatId, chats.id))
      .where(
        and(
          eq(chats.userId, userId),
          eq(chats.kind, "direct"),
          eq(chatMembers.botId, botId)
        )
      )

    if (directChats.length > 0) {
      await tx.delete(chats).where(
        and(
          eq(chats.userId, userId),
          inArray(
            chats.id,
            directChats.map((chat) => chat.id)
          )
        )
      )
    }

    const [deletedBot] = await tx
      .delete(bots)
      .where(and(eq(bots.id, botId), eq(bots.userId, userId)))
      .returning({ id: bots.id, name: bots.name })

    return deletedBot ?? null
  })

  if (!bot) {
    return { error: "That bot could not be found." }
  }

  revalidatePath("/(dashboard)", "layout")

  return { bot }
}
