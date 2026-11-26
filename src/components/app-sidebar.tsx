"use client"

import * as React from "react"
import {
  Briefcase,
  GalleryVerticalEnd,
  LayoutDashboard,
  ShieldCheck,
  Users,
  LayoutGrid,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar"

// This is sample data.
const data = {
  user: {
    name: "Administrator",
    email: "aditya.suryana@dea-corp.co.id",
    avatar: "/avatars/shadcn.jpg",
  },
  teams: [
    {
      name: "Duta Esa Adiperkasa",
      logo: "/dea-logo.png",
      plan: "Pengadaan",
    },
  ],
}

const allNavItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
    isActive: true,
  },
  {
    title: "Mitra",
    url: "/dashboard/mitra",
    icon: Users,
  },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [user, setUser] = React.useState({
    name: "Administrator",
    role: "Administrator",
    avatar: "/avatars/shadcn.jpg",
  })
  const [isAdmin, setIsAdmin] = React.useState(false)

  React.useEffect(() => {
    let session = localStorage.getItem("user_session")

    if (!session) {
      // Try to read user_session from shared cookies
      const match = document.cookie.match(/(?:^|; )user_session=([^;]*)/)
      if (match) {
        try {
          const decoded = decodeURIComponent(match[1])
          localStorage.setItem("user_session", decoded)
          session = decoded
        } catch (e) {
          console.error("Gagal memecah cookie user_session:", e)
        }
      }
    }

    if (session) {
      try {
        const userData = JSON.parse(session)
        const fullName = `${userData.firstName || ""} ${userData.lastName || ""}`.trim() || userData.username
        let role = userData.role || ""
        if (role === "Admin") {
          role = "Administrator"
          userData.role = "Administrator"
          localStorage.setItem("user_session", JSON.stringify(userData))
        }
        setUser({
          name: fullName || "Administrator",
          role: role || "Staff",
          avatar: "/avatars/shadcn.jpg"
        })
        const roleLower = role.toLowerCase()
        setIsAdmin(roleLower === "administrator")
      } catch (e) {
        console.error("Gagal memuat sesi user:", e)
      }
    }
  }, [])

  const navItems = allNavItems.filter((item) => !("adminOnly" in item && item.adminOnly && !isAdmin))

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navItems} />
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu className="mb-2">
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => {
                const hostname = window.location.hostname
                const isDev = hostname === 'localhost' || hostname === '127.0.0.1'
                window.location.href = isDev ? 'http://localhost:3000/portal' : 'https://sso.deahub.dev/portal'
              }}
              className="text-primary hover:text-primary hover:bg-primary/10 font-semibold cursor-pointer"
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Kembali ke Portal</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
