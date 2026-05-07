'use client'

import React, { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { ListOrdered, Clock, Play, CheckCircle2, AlertCircle, Plus, User2 } from "lucide-react"
import { appointmentService } from "@/services/appointment.service"
import { PageHeader, EmptyState } from "@/components/shared"
import { Button, Card, CardContent, Badge, Skeleton } from "@/components/ui"
import { StatusBadge } from "@/components/StatusBadge"
import { formatDate } from "@/lib/utils"
import type { Appointment, AppointmentStatus } from "@/types"
import { useRouter } from "next/navigation"
import { MOCK_QUEUE } from "@/lib/mock-data"

const QUEUE_COLUMNS: { status: AppointmentStatus; label: string; color: string; bg: string; icon: React.ComponentType<{className?:string}> }[] = [
  { status: "pending", label: "Menunggu", color: "text-amber-700", bg: "bg-amber-50 border-amber-200", icon: Clock },
  { status: "checked_in", label: "Check In", color: "text-purple-700", bg: "bg-purple-50 border-purple-200", icon: User2 },
  { status: "ongoing", label: "Dalam Periksa", color: "text-cyan-700", bg: "bg-cyan-50 border-cyan-200", icon: Play },
  { status: "completed", label: "Selesai", color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200", icon: CheckCircle2 },
]

export default function QueuePage() {
  const router = useRouter()

  const { data, isLoading } = useQuery({
    queryKey: ["queue-today"],
    queryFn: () => Promise.resolve({ data: MOCK_QUEUE, total: MOCK_QUEUE.length, page: 1, per_page: 20, last_page: 1 }),
    initialData: { data: MOCK_QUEUE, total: MOCK_QUEUE.length, page: 1, per_page: 20, last_page: 1 },
    staleTime: Infinity,
  })

  const appointments = data?.data ?? []

  return (
    <div>
      <PageHeader title="Antrian Hari Ini" description={`${formatDate(new Date())} · ${appointments.length} antrian`}>
        <Button size="sm" onClick={() => router.push("/appointments/new?walk_in=true")}>
          <Plus className="h-4 w-4" />
          Walk-in
        </Button>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {QUEUE_COLUMNS.map((col) => {
          const count = appointments.filter(a => a.status === col.status).length
          const Icon = col.icon
          return (
            <div key={col.status} className={`rounded-xl border p-4 ${col.bg}`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className={`text-xs font-semibold ${col.color}`}>{col.label}</div>
                  <div className="text-2xl font-bold mt-1">{count}</div>
                </div>
                <Icon className={`h-6 w-6 ${col.color} opacity-50`} />
              </div>
            </div>
          )
        })}
      </div>

      {/* Kanban-style Queue */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-64 w-full rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {QUEUE_COLUMNS.map((col) => {
            const colItems = appointments.filter(a => a.status === col.status)
            return (
              <div key={col.status} className="space-y-3">
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${col.bg} border`}>
                  <col.icon className={`h-4 w-4 ${col.color}`} />
                  <span className={`text-sm font-semibold ${col.color}`}>{col.label}</span>
                  <span className={`ml-auto text-xs font-bold ${col.color}`}>{colItems.length}</span>
                </div>
                {!colItems.length ? (
                  <div className="text-center py-8 text-xs text-[var(--muted-foreground)]">Kosong</div>
                ) : (
                  colItems.map((apt, idx) => (
                    <div
                      key={apt.id}
                      onClick={() => router.push(`/appointments/${apt.id}`)}
                      className="bg-white rounded-xl border border-[var(--border)] p-3 cursor-pointer hover:border-[var(--primary)] hover:shadow-sm transition-all"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="h-6 w-6 rounded-full bg-[var(--primary)] text-white text-xs font-bold flex items-center justify-center">
                          {idx + 1}
                        </div>
                        <span className="text-xs text-[var(--muted-foreground)]">
                          {new Date(apt.scheduled_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                      <div className="font-semibold text-sm">{apt.pet?.name}</div>
                      <div className="text-xs text-[var(--muted-foreground)]">{apt.owner?.name}</div>
                      {apt.chief_complaint && (
                        <div className="mt-1.5 text-xs bg-[var(--muted)] rounded px-2 py-1 text-[var(--foreground)]">
                          {apt.chief_complaint}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
