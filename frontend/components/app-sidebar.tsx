import * as React from "react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"

const data = {
  navMain: [
    {
      title: "Stat Entry",
      url: "#",
      items: [
        { title: "Manual Entry", url: "/dashboard/manual-entry" },
        { title: "Photo Entry", url: "/dashboard/photo-entry" },
      ],
    },
    {
      title: "Your Stats",
      url: "#",
      items: [
        { title: "Raw Stats", url: "/dashboard/raw-stats" },
        { title: "Charts", url: "/dashboard/charts" },
        { title: "Visualizer", url: "/dashboard/visualizer" },
      ],
    },
    {
      title: "My Team",
      url: "#",
      items: [
        { title: "Roster", url: "/dashboard/roster" },
        { title: "Manage Players", url: "/dashboard/manage-players" },
        { title: "Coaching Staff", url: "/dashboard/coaching-staff" },
        { title: "Team Settings", url: "/dashboard/team-settings" },
      ],
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <span className="px-2 py-1 text-lg font-bold">FastStat</span>
      </SidebarHeader>
      <SidebarContent>
        {data.navMain.map((item) => (
          <SidebarGroup key={item.title}>
            <SidebarGroupLabel>{item.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {item.items.map((child) => (
                  <SidebarMenuItem key={child.title}>
                    <SidebarMenuButton asChild>
                      <a href={child.url}>{child.title}</a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
