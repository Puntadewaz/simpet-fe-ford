'use client'

import React, { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Command } from "cmdk"
import {
  LayoutDashboard, Users, PawPrint, CalendarDays, ListOrdered,
  FileText, Syringe, Pill, Scissors, Hotel, Package, Receipt,
  Star, BarChart3, Settings, Plus, Search,
} from "lucide-react"

type CommandItem = {
  id: string
  label: string
  description?: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  group: string
  keywords?: string[]
}

const COMMANDS: CommandItem[] = [
  // Navigation
  { id: "dashboard", label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, group: "Navigasi" },
  { id: "owners", label: "Pemilik", href: "/owners", icon: Users, group: "Navigasi" },
  { id: "pets", label: "Hewan", href: "/pets", icon: PawPrint, group: "Navigasi" },
  { id: "appointments", label: "Appointment", href: "/appointments", icon: CalendarDays, group: "Navigasi" },
  { id: "queue", label: "Antrian", href: "/queue", icon: ListOrdered, group: "Navigasi" },
  { id: "emr", label: "Rekam Medis", href: "/emr", icon: FileText, group: "Navigasi" },
  { id: "vaccination", label: "Vaksinasi", href: "/vaccination", icon: Syringe, group: "Navigasi" },
  { id: "pharmacy", label: "Farmasi", href: "/pharmacy", icon: Pill, group: "Navigasi" },
  { id: "grooming", label: "Grooming", href: "/grooming", icon: Scissors, group: "Navigasi" },
  { id: "boarding", label: "Boarding", href: "/boarding", icon: Hotel, group: "Navigasi" },
  { id: "inventory", label: "Inventori", href: "/inventory", icon: Package, group: "Navigasi" },
  { id: "billing", label: "Billing", href: "/billing", icon: Receipt, group: "Navigasi" },
  { id: "membership", label: "Membership", href: "/membership", icon: Star, group: "Navigasi" },
  { id: "reporting", label: "Laporan", href: "/reporting", icon: BarChart3, group: "Navigasi" },
  { id: "settings", label: "Pengaturan", href: "/settings", icon: Settings, group: "Navigasi" },
  // Quick actions
  { id: "new-owner", label: "Tambah Pemilik Baru", description: "Buka form pendaftaran pemilik", href: "/owners/new", icon: Plus, group: "Tindakan Cepat", keywords: ["tambah", "daftar", "pemilik"] },
  { id: "new-pet", label: "Tambah Hewan Baru", description: "Buka form pendaftaran hewan", href: "/pets/new", icon: Plus, group: "Tindakan Cepat", keywords: ["tambah", "daftar", "hewan"] },
  { id: "new-appt", label: "Buat Appointment", description: "Buka form appointment baru", href: "/appointments/new", icon: Plus, group: "Tindakan Cepat", keywords: ["jadwal", "booking"] },
  { id: "new-emr", label: "Buat EMR Baru", description: "Buka form rekam medis baru", href: "/emr/new", icon: Plus, group: "Tindakan Cepat", keywords: ["rekam", "medis"] },
]

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter()

  const runCommand = useCallback((href: string) => {
    onOpenChange(false)
    router.push(href)
  }, [onOpenChange, router])

  if (!open) return null

  const groups = Array.from(new Set(COMMANDS.map(c => c.group)))

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4"
      onClick={() => onOpenChange(false)}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      {/* Panel */}
      <div
        className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-[var(--border)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <Command className="[&_[cmdk-input-wrapper]]:px-4 [&_[cmdk-input-wrapper]]:py-3 [&_[cmdk-input-wrapper]]:border-b [&_[cmdk-input-wrapper]]:border-[var(--border)]">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border)]">
            <Search className="h-4 w-4 text-[var(--muted-foreground)] flex-shrink-0" />
            <Command.Input
              autoFocus
              placeholder="Cari halaman, fitur, atau tindakan..."
              className="flex-1 text-sm outline-none bg-transparent placeholder:text-[var(--muted-foreground)]"
            />
            <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border border-[var(--border)] bg-[var(--muted)] px-1.5 text-[10px] font-medium text-[var(--muted-foreground)]">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-80 overflow-y-auto py-2">
            <Command.Empty className="py-8 text-center text-sm text-[var(--muted-foreground)]">
              Tidak ada hasil untuk pencarian ini
            </Command.Empty>

            {groups.map((group) => {
              const items = COMMANDS.filter(c => c.group === group)
              return (
                <Command.Group key={group} heading={group} className="[&_[cmdk-group-heading]]:px-4 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[var(--muted-foreground)]">
                  {items.map((item) => {
                    const Icon = item.icon
                    return (
                      <Command.Item
                        key={item.id}
                        value={`${item.label} ${item.keywords?.join(" ") ?? ""}`}
                        onSelect={() => runCommand(item.href)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm cursor-pointer hover:bg-[var(--muted)] data-[selected=true]:bg-[var(--muted)] transition-colors rounded-lg mx-2"
                      >
                        <div className="h-7 w-7 rounded-lg bg-[var(--muted)] flex items-center justify-center flex-shrink-0">
                          <Icon className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium">{item.label}</div>
                          {item.description && (
                            <div className="text-xs text-[var(--muted-foreground)] truncate">{item.description}</div>
                          )}
                        </div>
                      </Command.Item>
                    )
                  })}
                </Command.Group>
              )
            })}
          </Command.List>

          <div className="border-t border-[var(--border)] px-4 py-2 flex items-center gap-4 text-[10px] text-[var(--muted-foreground)]">
            <span><kbd className="font-mono">↑↓</kbd> navigasi</span>
            <span><kbd className="font-mono">↵</kbd> pilih</span>
            <span><kbd className="font-mono">ESC</kbd> tutup</span>
            <span className="ml-auto opacity-60">SimPet Command</span>
          </div>
        </Command>
      </div>
    </div>
  )
}

export function useCommandPalette() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function handleKeydown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setOpen((v) => !v)
      }
      if (e.key === "Escape") {
        setOpen(false)
      }
    }
    window.addEventListener("keydown", handleKeydown)
    return () => window.removeEventListener("keydown", handleKeydown)
  }, [])

  return { open, setOpen }
}
