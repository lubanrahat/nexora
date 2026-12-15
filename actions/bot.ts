"use server"

import { auth } from "@clerk/nextjs/server"
import { revalidatePath } from "next/cache"

import { db } from "@/lib/db"
import { bots } from "@/lib/db/schema"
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

  const [bot] = await db
    .insert(bots)
    .values({
      userId,
      name: parsed.data.name,
      avatar: parsed.data.avatar,
      job: parsed.data.job,
      instructions: parsed.data.instructions || null,
    })
    .returning()

  revalidatePath("/")

  return { bot }
}
