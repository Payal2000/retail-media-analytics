"use client"

import * as React from "react"
import {
  LayoutDashboard,
  Megaphone,
  Package,
  Building2,
  MapPin,
  BarChart3,
  Settings,
  Activity,
  TrendingUp,
  DollarSign,
} from "lucide-react"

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
  SidebarFooter,
  SidebarRail,
} from "@/components/ui/sidebar"

const { useState, useEffect } = React

// Navigation items matching the retail media analytics data structure
const navItems = [
  {
    title: "Overview",
    icon: LayoutDashboard,
    url: "/",
    description: "Real-time dashboard",
  },
  {
    title: "Campaigns",
    icon: Megaphone,
    url: "/campaigns",
    description: "Campaign performance",
  },
  {
    title: "Products",
    icon: Package,
    url: "/products",
    description: "Product analytics",
  },
  {
    title: "Advertisers",
    icon: Building2,
    url: "/advertisers",
    description: "Advertiser metrics",
  },
  {
    title: "Placements",
    icon: MapPin,
    url: "/placements",
    description: "Placement breakdown",
  },
]

const analyticsItems = [
  {
    title: "Performance",
    icon: TrendingUp,
    url: "/analytics/performance",
  },
  {
    title: "Financial",
    icon: DollarSign,
    url: "/analytics/financial",
  },
  {
    title: "Live Events",
    icon: Activity,
    url: "/analytics/events",
  },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [isDemoMode, setIsDemoMode] = useState(false)

  useEffect(() => {
    // Check demo mode on client side only to avoid hydration mismatch
    setIsDemoMode(process.env.DEMO_MODE === 'true')
  }, [])

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 shadow-lg shadow-violet-500/20">
                <BarChart3 className="size-4 text-white" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold bg-gradient-to-r from-violet-200 to-purple-200 bg-clip-text text-transparent">Retail Media</span>
                <span className="truncate text-xs text-sidebar-foreground/70">Analytics Platform</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild tooltip={item.description}>
                    <a href={item.url}>
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Analytics</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {analyticsItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild tooltip={item.title}>
                    <a href={item.url}>
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Settings">
              <a href="/settings">
                <Settings className="size-4" />
                <span>Settings</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        {isDemoMode && (
          <div className="px-3 py-2 text-xs text-sidebar-foreground/50">
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400/50" />
              <span>Demo Mode</span>
            </div>
          </div>
        )}
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
