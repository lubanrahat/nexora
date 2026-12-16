import { auth } from "@clerk/nextjs/server"
import { PlusIcon } from "lucide-react"
import { nanoid } from "nanoid"

import { ChatAvatar } from "@/components/chat-avatar"
import { BotDialog } from "@/components/bot-dialog"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export default async function Page() {
  // Signed-out requests are redirected to sign-in from here, not in proxy.ts.
  await auth.protect()

  // New seed per request, so every refresh greets you with a different face.
  const seed = nanoid()

  return (
    <Empty className="min-h-svh">
      <EmptyHeader>
        <EmptyMedia>
          <ChatAvatar seed={seed} className="size-10" />
        </EmptyMedia>
        <EmptyTitle>Meet your first bot</EmptyTitle>
        <EmptyDescription>
          Every bot gets its own personality, memory, and face. Spawn one up and
          start the conversation.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <BotDialog>
          <Button variant="secondary" size="sm">
            <PlusIcon data-icon="inline-start" />
            Create a new bot
          </Button>
        </BotDialog>
      </EmptyContent>
    </Empty>
  )
}
