'use client'

import React, { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { Sidebar, Topbar } from "./Sidebar"
import { CommandPalette, useCommandPalette } from "./CommandPalette"
import { useUIStore } from "@/stores/ui.store"

const ThreeBackground = dynamic(() => import("./ThreeBackground"), {
  ssr: false,
  loading: () => null,
})

export function AppShell({ children, title }: { children: React.ReactNode; title?: string }) {
  const { open, setOpen } = useCommandPalette()
  const { theme } = useUIStore()
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  // Apply dark class to <html>
  useEffect(() => {
    const root = document.documentElement
    if (theme === "dark") root.classList.add("dark")
    else root.classList.remove("dark")
  }, [theme])

  return (
    <div className="flex h-dvh overflow-hidden bg-[var(--background)]" style={{ position: "relative" }}>
      <ThreeBackground dark={theme === "dark"} />
      <Sidebar mobileOpen={mobileSidebarOpen} onMobileClose={() => setMobileSidebarOpen(false)} />
      <div className="flex flex-col flex-1 overflow-hidden" style={{ position: "relative", zIndex: 1 }}>
        <Topbar
          title={title}
          onOpenCommandPalette={() => setOpen(true)}
          onOpenMobileMenu={() => setMobileSidebarOpen(true)}
        />
        <main className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6">
          {children}
        </main>
      </div>
      <CommandPalette open={open} onOpenChange={setOpen} />
    </div>
  )
}
