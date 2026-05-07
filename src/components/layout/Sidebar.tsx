'use client'

import React, { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard, Users, PawPrint, CalendarDays, ListOrdered,
  FileText, Syringe, Pill, Scissors, Hotel, Package, Receipt,
  Star, BarChart3, Settings, ChevronLeft, ChevronRight,
  Search, LogOut, Building2, Sun, Moon, Bell, Menu, ChevronsUpDown,
} from "lucide-react"
import { cn, initials } from "@/lib/utils"
import { useUIStore } from "@/stores/ui.store"
import { useAuthStore } from "@/stores/auth.store"
import { Avatar } from "@/components/ui"
import { ROLE_LABELS } from "@/lib/constants"

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  LayoutDashboard, Users, PawPrint, CalendarDays, ListOrdered,
  FileText, Syringe, Pill, Scissors, Hotel, Package, Receipt,
  Star, BarChart3, Settings,
}

const NAV_GROUPS = [
  {
    label: "Utama",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
      { href: "/owners", label: "Pemilik", icon: "Users" },
      { href: "/pets", label: "Hewan", icon: "PawPrint" },
    ],
  },
  {
    label: "Klinik",
    items: [
      { href: "/appointments", label: "Appointment", icon: "CalendarDays" },
      { href: "/queue", label: "Antrian", icon: "ListOrdered" },
      { href: "/emr", label: "Rekam Medis", icon: "FileText" },
      { href: "/vaccination", label: "Vaksinasi", icon: "Syringe" },
      { href: "/pharmacy", label: "Farmasi", icon: "Pill" },
    ],
  },
  {
    label: "Layanan",
    items: [
      { href: "/grooming", label: "Grooming", icon: "Scissors" },
      { href: "/boarding", label: "Boarding", icon: "Hotel" },
    ],
  },
  {
    label: "Bisnis",
    items: [
      { href: "/inventory", label: "Inventori", icon: "Package" },
      { href: "/billing", label: "Billing", icon: "Receipt" },
      { href: "/membership", label: "Membership", icon: "Star" },
      { href: "/reporting", label: "Laporan", icon: "BarChart3" },
      { href: "/settings", label: "Pengaturan", icon: "Settings" },
    ],
  },
]

export function Sidebar({
  mobileOpen = false,
  onMobileClose,
}: {
  mobileOpen?: boolean
  onMobileClose?: () => void
}) {
  const pathname = usePathname()
  const { sidebarCollapsed, toggleSidebar } = useUIStore()
  const { user } = useAuthStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  // Prevent hydration flash — render full sidebar until Zustand hydrates
  const isMobileOpen = mounted && mobileOpen
  const collapsed = mounted && sidebarCollapsed && !isMobileOpen

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 bg-black/50 backdrop-blur-[1px] transition-opacity md:hidden",
          isMobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        style={{ zIndex: 39 }}
        onClick={onMobileClose}
      />

      <aside
        className={cn(
          "flex flex-col h-full transition-all duration-300",
          "fixed inset-y-0 left-0 md:relative md:inset-auto",
          "w-[84vw] max-w-[288px] md:w-[224px] md:max-w-none",
          isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
        style={{
          width: collapsed ? "60px" : undefined,
          background: "var(--sidebar)",
          borderRight: "1px solid var(--sidebar-border)",
          zIndex: 40,
        }}
      >
      {/* Logo */}
      <div className={cn(
        "flex items-center gap-3 px-4 py-5 shrink-0",
        collapsed && "justify-center px-2"
      )}>
        <div
          className="h-8 w-8 rounded-xl flex items-center justify-center shrink-0 relative"
          style={{
            background: "linear-gradient(135deg, #0891b2, #7c3aed)",
            boxShadow: "0 0 16px rgba(8,145,178,0.4)",
          }}
        >
          <PawPrint className="h-4 w-4 text-white" />
        </div>
        {!collapsed && (
          <div>
            <div className="font-bold text-sm leading-tight tracking-wide" style={{ color: "var(--sidebar-foreground-strong)" }}>SimPet</div>
            <div className="text-[10px] leading-tight" style={{ color: "var(--sidebar-label)" }}>Pet Care System</div>
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="mx-3 h-px mb-1" style={{ background: "var(--sidebar-border)" }} />

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto sidebar-scroll py-2 px-2 space-y-3" style={{ minHeight: 0 }}>
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <div
                className="text-[9px] font-bold uppercase tracking-widest px-2 mb-1.5"
                style={{ color: "var(--sidebar-label)" }}
              >
                {group.label}
              </div>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = ICON_MAP[item.icon]
                const active = pathname === item.href || pathname.startsWith(item.href + "/")
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm transition-all duration-150 group relative overflow-hidden",
                        collapsed && "justify-center px-0"
                      )}
                      style={{
                        color: active ? "var(--sidebar-active-foreground)" : "var(--sidebar-foreground)",
                        background: active ? "var(--sidebar-active-bg)" : undefined,
                        borderLeft: active && !collapsed ? "2px solid var(--sidebar-active)" : undefined,
                        paddingLeft: active && !collapsed ? "8px" : undefined,
                      }}
                      title={collapsed ? item.label : undefined}
                      onClick={() => {
                        if (isMobileOpen) onMobileClose?.()
                      }}
                    >
                      {!active && (
                        <span
                          className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
                          style={{ background: "var(--sidebar-hover)" }}
                        />
                      )}
                      <Icon className="h-4 w-4 shrink-0 transition-colors" style={{
                        color: active ? "var(--sidebar-active)" : "var(--sidebar-foreground)"
                      }} />
                      {!collapsed && (
                        <span
                          className="font-medium text-[13px]"
                          style={{ color: active ? "var(--sidebar-active-foreground)" : "var(--sidebar-foreground)" }}
                        >
                          {item.label}
                        </span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom divider */}
      <div className="mx-3 h-px mt-1 mb-2" style={{ background: "var(--sidebar-border)" }} />

      {/* User */}
      <div className={cn("pb-3 px-2", collapsed && "flex justify-center")}>
        {collapsed ? (
          <Avatar src={user?.avatar} fallback={initials(user?.name ?? "U")} size="sm" />
        ) : (
          <div className="flex items-center gap-2 px-1">
            <Avatar src={user?.avatar} fallback={initials(user?.name ?? "U")} size="sm" />
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-semibold truncate" style={{ color: "var(--sidebar-foreground-strong)" }}>
                {user?.name ?? "User"}
              </div>
              <div className="text-[10px] truncate" style={{ color: "var(--sidebar-label)" }}>
                {user ? ROLE_LABELS[user.role] : ""}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-16 h-6 w-6 rounded-full items-center justify-center transition-colors hidden md:flex"
        style={{
          background: "var(--sidebar)",
          border: "1px solid var(--sidebar-border)",
          color: "var(--sidebar-foreground)",
          zIndex: 20,
        }}
      >
        {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </button>
      </aside>
    </>
  )
}

export function Topbar({
  title,
  onOpenCommandPalette,
  onOpenMobileMenu,
}: {
  title?: string
  onOpenCommandPalette?: () => void
  onOpenMobileMenu?: () => void
}) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, logout } = useAuthStore()
  const { theme, toggleTheme } = useUIStore()
  const isDark = theme === "dark"
  const [branchOpen, setBranchOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const branchRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)
  const userRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setBranchOpen(false)
    setNotifOpen(false)
    setUserMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node
      if (branchRef.current && !branchRef.current.contains(target)) setBranchOpen(false)
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false)
      if (userRef.current && !userRef.current.contains(target)) setUserMenuOpen(false)
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleLogout = () => {
    logout()
    localStorage.removeItem("access_token")
    router.replace("/login")
  }

  return (
    <header
      className="h-14 flex items-center px-3 sm:px-5 gap-2 sm:gap-3 shrink-0"
      style={{
        background: "var(--background)",
        borderBottom: "1px solid var(--border)",
        backdropFilter: "blur(8px)",
        position: "relative",
        zIndex: 5,
      }}
    >
      <button
        onClick={onOpenMobileMenu}
        className="md:hidden h-9 w-9 rounded-xl flex items-center justify-center text-[var(--muted-foreground)]"
        style={{ border: "1px solid var(--border)", background: "var(--muted)" }}
        title="Buka menu"
      >
        <Menu className="h-4 w-4" />
      </button>

      {/* Command palette trigger */}
      <button
        onClick={onOpenCommandPalette}
        className="flex items-center gap-2 h-9 px-2.5 sm:px-3 rounded-xl text-sm text-[var(--muted-foreground)] transition-all min-w-0"
        style={{
          background: "var(--muted)",
          border: "1px solid var(--border)",
          flex: "1",
        }}
      >
        <Search className="h-3.5 w-3.5 flex-shrink-0" />
        <span className="flex-1 text-left text-xs truncate">Cari atau ketik perintah...</span>
        <div className="hidden sm:flex items-center gap-0.5">
          <kbd className="h-4 px-1 rounded text-[10px] font-medium" style={{ background: "var(--border)", color: "var(--muted-foreground)" }}>⌘</kbd>
          <kbd className="h-4 px-1 rounded text-[10px] font-medium" style={{ background: "var(--border)", color: "var(--muted-foreground)" }}>K</kbd>
        </div>
      </button>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        {/* Branch */}
        <div className="relative hidden lg:block" ref={branchRef}>
          <button
            onClick={() => {
              setBranchOpen((v) => !v)
              setNotifOpen(false)
              setUserMenuOpen(false)
            }}
            className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] px-2.5 py-1.5 rounded-lg hover:bg-[var(--muted)] transition-colors"
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>Klinik Utama</span>
            <ChevronsUpDown className="h-3 w-3" />
          </button>
          {branchOpen && (
            <div className="absolute right-0 mt-2 w-52 rounded-xl border border-[var(--border)] bg-white shadow-lg p-1 z-30">
              <button
                onClick={() => setBranchOpen(false)}
                className="w-full text-left rounded-lg px-3 py-2 text-xs bg-[var(--muted)] text-[var(--foreground)]"
              >
                Klinik Utama (aktif)
              </button>
              <button
                onClick={() => {
                  setBranchOpen(false)
                  router.push("/settings")
                }}
                className="w-full text-left rounded-lg px-3 py-2 text-xs text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
              >
                Pengaturan Klinik
              </button>
            </div>
          )}
        </div>

        {/* Dark mode toggle */}
        <button
          onClick={toggleTheme}
          title={isDark ? "Mode Terang" : "Mode Gelap"}
          className="h-9 w-9 rounded-xl flex items-center justify-center transition-all hover:scale-105"
          style={{
            background: isDark ? "rgba(34,211,238,0.12)" : "var(--muted)",
            border: "1px solid var(--border)",
            color: isDark ? "#22d3ee" : "var(--muted-foreground)",
          }}
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Notifications */}
        <div className="relative hidden sm:block" ref={notifRef}>
          <button
            onClick={() => {
              setNotifOpen((v) => !v)
              setBranchOpen(false)
              setUserMenuOpen(false)
            }}
            className="relative flex h-9 w-9 rounded-xl items-center justify-center hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            style={{ border: "1px solid var(--border)" }}
            title="Notifikasi"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500" />
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[var(--border)] bg-white shadow-lg z-30 overflow-hidden">
              <div className="px-3 py-2 border-b border-[var(--border)] text-xs font-semibold text-[var(--foreground)]">Notifikasi</div>
              <div className="p-2 space-y-1">
                <button
                  onClick={() => {
                    setNotifOpen(false)
                    router.push("/queue")
                  }}
                  className="w-full text-left rounded-lg px-2.5 py-2 hover:bg-[var(--muted)]"
                >
                  <div className="text-xs font-medium">3 pasien menunggu antrian</div>
                  <div className="text-[11px] text-[var(--muted-foreground)]">Klik untuk buka halaman antrian</div>
                </button>
                <button
                  onClick={() => {
                    setNotifOpen(false)
                    router.push("/vaccination")
                  }}
                  className="w-full text-left rounded-lg px-2.5 py-2 hover:bg-[var(--muted)]"
                >
                  <div className="text-xs font-medium">Vaksin due hari ini</div>
                  <div className="text-[11px] text-[var(--muted-foreground)]">Klik untuk buka jadwal vaksin</div>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative" ref={userRef}>
          <button
            onClick={() => {
              setUserMenuOpen((v) => !v)
              setBranchOpen(false)
              setNotifOpen(false)
            }}
            className="flex items-center gap-2 hover:bg-[var(--muted)] pl-1 pr-2.5 py-1 rounded-xl transition-colors"
            style={{ border: "1px solid var(--border)" }}
          >
            <Avatar src={user?.avatar} fallback={initials(user?.name ?? "U")} size="sm" />
            <span className="hidden md:block text-xs font-medium text-[var(--foreground)]">{user?.name ?? "User"}</span>
            <ChevronsUpDown className="h-3 w-3 text-[var(--muted-foreground)]" />
          </button>
          {userMenuOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl border border-[var(--border)] bg-white shadow-lg p-1 z-30">
              <button
                onClick={() => {
                  setUserMenuOpen(false)
                  router.push("/settings")
                }}
                className="w-full rounded-lg px-3 py-2 text-left text-sm text-[var(--foreground)] hover:bg-[var(--muted)] flex items-center gap-2"
              >
                <Settings className="h-4 w-4" />
                Settings
              </button>
              <button
                onClick={handleLogout}
                className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
