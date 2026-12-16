"use client"

import { UserButton } from "@clerk/nextjs"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { PlusIcon, SearchIcon, UsersIcon } from "lucide-react"
import * as React from "react"

import { BotDialog } from "@/components/bot-dialog"
import { ChatAvatar } from "@/components/chat-avatar"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import type { SidebarChat } from "@/queries/bots"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"

function ChatPreview({
  chat,
  compactAvatar = false,
}: {
  chat: SidebarChat
  compactAvatar?: boolean
}) {
  return (
    <>
      <ChatAvatar
        seed={chat.avatar}
        className={
          compactAvatar ? "group-data-[collapsible=icon]:size-4" : undefined
        }
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex min-w-0 items-center justify-between gap-2">
          <span className="truncate font-medium">{chat.name}</span>
          <span className="shrink-0 text-xs text-muted-foreground">
            {chat.lastMessageDistance}
          </span>
        </div>
        <span className="truncate text-xs text-muted-foreground">
          {chat.lastMessagePreview}
        </span>
      </div>
    </>
  )
}

export function AppSidebar({ chats }: { chats: SidebarChat[] }) {
  const router = useRouter()
  const pathname = usePathname()
  const { state } = useSidebar()
  const [botDialogOpen, setBotDialogOpen] = React.useState(false)
  const [chatSearchOpen, setChatSearchOpen] = React.useState(false)

  React.useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault()
        setChatSearchOpen((open) => !open)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Create"
                  className="aria-expanded:bg-transparent dark:aria-expanded:bg-transparent"
                />
              }
            >
              <PlusIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={() => setBotDialogOpen(true)}>
                <PlusIcon />
                Create new bot
              </DropdownMenuItem>
              <DropdownMenuItem>
                <UsersIcon />
                Create group chat
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <Button
          type="button"
          variant="ghost"
          aria-label="Search chats"
          title="Search chats"
          className="h-8 w-full min-w-0 justify-start rounded-lg border border-input bg-transparent px-2.5 py-1 text-base font-normal text-muted-foreground transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-2! group-data-[collapsible=icon]:text-sidebar-foreground dark:group-data-[collapsible=icon]:bg-transparent"
          onClick={() => setChatSearchOpen(true)}
        >
          <SearchIcon data-icon="inline-start" />
          <span className="flex-1 text-left group-data-[collapsible=icon]:hidden">
            Search
          </span>
          <KbdGroup className="group-data-[collapsible=icon]:hidden">
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
        </Button>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Chats</SidebarGroupLabel>
          <SidebarGroupContent>
            {chats.length > 0 ? (
              <SidebarMenu>
                {chats.map((chat) => (
                  <SidebarMenuItem key={chat.id}>
                    <SidebarMenuButton
                      render={<Link href={`/chats/${chat.id}`} />}
                      tooltip={chat.name}
                      isActive={pathname === `/chats/${chat.id}`}
                      className="h-auto min-h-12 items-center py-2 group-data-[collapsible=icon]:h-8! group-data-[collapsible=icon]:min-h-8! group-data-[collapsible=icon]:gap-0"
                    >
                      <ChatPreview chat={chat} compactAvatar />
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            ) : (
              <p className="px-2 py-2 text-sm text-muted-foreground">
                No chats yet
              </p>
            )}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-0">
        <SidebarMenu>
          <SidebarMenuItem className="flex justify-center">
            {/*
              UserButton ignores className and its appearance drops nested
              pseudo styles, so it cannot paint its own hover state. The menu
              button owns the row instead: it renders the hover, active and
              focus-ring styles, while the Clerk trigger stays transparent and
              fills it, so the whole row behaves like a regular menu button.
            */}
            <SidebarMenuButton
              size="lg"
              className="h-16 rounded-none p-0 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sidebar-ring group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:rounded-md"
              render={<div />}
            >
              <UserButton
                showName
                appearance={{
                  elements: {
                    rootBox: {
                      display: "block",
                      width: "100%",
                      height: "100%",
                    },
                    userButtonTrigger: {
                      width: "100%",
                      height: "100%",
                      padding: state === "collapsed" ? 0 : "0 1rem",
                      borderRadius: 0,
                      justifyContent: "flex-start",
                      backgroundColor: "transparent",
                      color: "inherit",
                    },
                    userButtonBox: {
                      width: "100%",
                      flexDirection: "row-reverse",
                      justifyContent: "flex-end",
                    },
                    userButtonAvatarBox: {
                      width: "1.5rem",
                      height: "1.5rem",
                    },
                    userButtonOuterIdentifier: {
                      minWidth: 0,
                      overflow: "hidden",
                      paddingInlineStart: 0,
                      color: "inherit",
                      fontSize: "0.875rem",
                      fontWeight: "400",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    },
                  },
                }}
              />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
      <BotDialog open={botDialogOpen} onOpenChange={setBotDialogOpen} />
      <CommandDialog
        open={chatSearchOpen}
        onOpenChange={setChatSearchOpen}
        title="Search chats"
        description="Search your chats by name or message."
      >
        <Command>
          <CommandInput placeholder="Search chats..." />
          <CommandList>
            <CommandEmpty>No chats found.</CommandEmpty>
            <CommandGroup heading="Chats">
              {chats.map((chat) => (
                <CommandItem
                  key={chat.id}
                  value={`${chat.name} ${chat.lastMessagePreview ?? ""}`}
                  className="py-2"
                  onSelect={() => {
                    setChatSearchOpen(false)
                    router.push(`/chats/${chat.id}`)
                  }}
                >
                  <ChatPreview chat={chat} />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </Sidebar>
  )
}
