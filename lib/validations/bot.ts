import { createInsertSchema } from "drizzle-zod"
import { z } from "zod"

import { bots } from "@/lib/db/schema"

// Insert schema generated from the Drizzle table, with the messages the form
// shows. Every column is covered, including the ones only the server sets.
export const insertBotSchema = createInsertSchema(bots, {
  name: (schema) =>
    schema
      .trim()
      .min(1, "Give your bot a name.")
      .max(60, "Keep the name under 60 characters."),
  job: (schema) =>
    schema
      .trim()
      .min(1, "Say what the bot is for.")
      .max(80, "Keep the job under 80 characters."),
  avatar: (schema) => schema.trim().min(1, "Shuffle the face again."),
})

// What the dialog is allowed to send. `id`, `userId`, `sandboxId` and
// `createdAt` stay out: the id and timestamps are defaults, the sandbox is
// created later, and the owner comes from Clerk inside the action.
export const createBotSchema = insertBotSchema
  .pick({ name: true, job: true, avatar: true })
  .extend({
    instructions: z
      .string()
      .trim()
      .max(2000, "Keep the instructions under 2000 characters.")
      .optional(),
  })

export type CreateBotInput = z.infer<typeof createBotSchema>
