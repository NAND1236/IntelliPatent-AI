"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  LayoutDashboard, 
  Upload, 
  Search, 
  Map, 
  FileEdit, 
  FileText, 
  Settings,
  LogOut
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar"

const menuItems = [
  { title: "Overview", icon: LayoutDashboard, href: "/dashboard" },
  { title: "Upload Patent", icon: Upload, href: "/dashboard/upload-patent" },
  { title: "Similarity Search", icon: Search, href: "/dashboard/similarity-search" },
  { title: "Novelty Map", icon: Map, href: "/dashboard/novelty-map" },
  { title: "Claim Refinement", icon: FileEdit, href: "/dashboard/claim-suggestions" },
  { title: "Reports", icon: FileText, href: "/dashboard/report" },
]

export function SidebarNav() {
  const pathname = usePathname()

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 flex items-center px-6 border-b border-sidebar-border">
        <div className="flex items-center gap-2 font-bold text-xl tracking-tight text-white group-data-[collapsible=icon]:hidden">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
            <span className="text-primary font-black">P</span>
          </div>
          <span>PatentSight AI</span>
        </div>
        <div className="hidden group-data-[collapsible=icon]:flex w-full items-center justify-center">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
             <span className="text-primary font-black">P</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-white/50 group-data-[collapsible=icon]:hidden">Analytics Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname === item.href}
                    tooltip={item.title}
                    className="data-[active=true]:bg-sidebar-accent"
                  >
                    <Link href={item.href}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Settings">
              <Link href="/dashboard/settings">
                <Settings />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton className="text-red-300 hover:text-red-100 hover:bg-red-900/20" tooltip="Logout">
              <LogOut />
              <span>Sign Out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}