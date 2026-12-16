import { UserButton } from "@clerk/nextjs"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarContent />
      <SidebarFooter className="p-0">
        <SidebarMenu>
          <SidebarMenuItem>
            {/*
              UserButton ignores className and its appearance drops nested
              pseudo styles, so it cannot paint its own hover state. The menu
              button owns the row instead: it renders the hover, active and
              focus-ring styles, while the Clerk trigger stays transparent and
              fills it, so the whole row behaves like a regular menu button.
            */}
            <SidebarMenuButton
              size="lg"
              className="h-16 rounded-none p-0 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sidebar-ring"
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
                      padding: "0 1rem",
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
    </Sidebar>
  )
}
