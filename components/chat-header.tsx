import { MonitorIcon } from "lucide-react"

import { BotDialog } from "@/components/bot-dialog"
import { ChatAvatar } from "@/components/chat-avatar"
import { Button } from "@/components/ui/button"
import type { ChatDetails } from "@/chats/queries"

function ChatHeader({ chat }: { chat: ChatDetails }) {
  return (
    <header className="flex h-13 items-center justify-between border-b px-3">
      {chat.bot ? (
        <BotDialog bot={chat.bot}>
          <Button
            type="button"
            variant="ghost"
            className="min-w-0 justify-start gap-2 px-2"
            aria-label={`Edit ${chat.name}`}
          >
            <ChatAvatar seed={chat.avatar} className="size-4" />
            <span className="truncate text-sm font-medium">{chat.name}</span>
          </Button>
        </BotDialog>
      ) : (
        <div className="flex min-w-0 items-center gap-2">
          <ChatAvatar seed={chat.avatar} className="size-4" />
          <span className="truncate text-sm font-medium">{chat.name}</span>
        </div>
      )}
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label="Desktop view"
      >
        <MonitorIcon data-icon="inline-start" />
      </Button>
    </header>
  )
}

export { ChatHeader }
