'use client'

import React, { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Plus, Calendar, List, Filter, Clock, ChevronRight } from "lucide-react"
import { appointmentService } from "@/services/appointment.service"
import { PageHeader, EmptyState, ErrorState, DataTable, Pagination, type Column } from "@/components/shared"
import { Button, Badge } from "@/components/ui"
import { AppointmentCard } from "@/components/AppointmentCard"
import { StatusBadge } from "@/components/StatusBadge"
import { APPOINTMENT_STATUS_CONFIG } from "@/lib/constants"
import { formatDate, formatDateTime } from "@/lib/utils"
import type { Appointment, AppointmentStatus } from "@/types"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { MOCK_APPOINTMENTS } from "@/lib/mock-data"

const STATUS_FILTERS: { label: string; value: AppointmentStatus | "" }[] = [
  { label: "Semua", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Checked In", value: "checked_in" },
  { label: "Ongoing", value: "ongoing" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
]

export default function AppointmentsPage() {
  const router = useRouter()
  const qc = useQueryClient()
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | "">("")
  const [view, setView] = useState<"cards" | "table">("cards")
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ["appointments", { status: statusFilter, page }],
    queryFn: () => Promise.resolve({ data: MOCK_APPOINTMENTS, total: MOCK_APPOINTMENTS.length, page: 1, per_page: 20, last_page: 1 }),
    initialData: { data: MOCK_APPOINTMENTS, total: MOCK_APPOINTMENTS.length, page: 1, per_page: 20, last_page: 1 },
    staleTime: Infinity,
  })

  const { mutate: updateStatus } = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      appointmentService.updateStatus(id, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["appointments"] }); toast.success("Status diperbarui") },
    onError: () => toast.error("Gagal memperbarui status"),
  })

  const filtered = (data?.data ?? []).filter((apt) => {
    if (statusFilter) return apt.status === statusFilter
    return true
  })

  const columns: Column<Appointment>[] = [
    {
      key: "pet",
      header: "Hewan / Pemilik",
      cell: (row) => (
        <div>
          <div className="font-medium text-sm">{row.pet?.name}</div>
          <div className="text-xs text-[var(--muted-foreground)]">{row.owner?.name}</div>
        </div>
      ),
    },
    {
      key: "type",
      header: "Tipe",
      cell: (row) => (
        <Badge variant={row.type === "veterinary" ? "info" : row.type === "grooming" ? "purple" : "warning"}>
          {row.type === "veterinary" ? "Veterinary" : row.type === "grooming" ? "Grooming" : "Boarding"}
        </Badge>
      ),
    },
    {
      key: "schedule",
      header: "Jadwal",
      cell: (row) => (
        <div className="flex items-center gap-1 text-sm">
          <Clock className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
          {formatDateTime(row.scheduled_at)}
        </div>
      ),
    },
    {
      key: "complaint",
      header: "Keluhan",
      cell: (row) => <span className="text-sm text-[var(--muted-foreground)]">{row.chief_complaint ?? "-"}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge type="appointment" status={row.status} dot />,
    },
    {
      key: "actions",
      header: "",
      width: "48px",
      cell: (row) => <ChevronRight className="h-4 w-4 text-[var(--muted-foreground)]" />,
    },
  ]

  return (
    <div>
      <PageHeader title="Appointment" description="Jadwal appointment & antrian klinik">
        <Button size="sm" onClick={() => router.push("/appointments/new")}>
          <Plus className="h-4 w-4" />
          Buat Appointment
        </Button>
      </PageHeader>

      {/* Status Filter Pills */}
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              statusFilter === f.value
                ? "bg-[var(--primary)] text-white"
                : "bg-white border border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
            }`}
          >
            {f.label}
            {f.value && data?.data.filter(a => a.status === f.value).length
              ? ` (${data.data.filter(a => a.status === f.value).length})`
              : ""}
          </button>
        ))}
        <div className="ml-auto flex gap-1">
          <button onClick={() => setView("cards")} className={`h-8 w-8 rounded-lg border flex items-center justify-center text-xs ${view === "cards" ? "bg-[var(--primary)] text-white border-[var(--primary)]" : "border-[var(--border)] hover:bg-[var(--muted)]"}`}>⊞</button>
          <button onClick={() => setView("table")} className={`h-8 w-8 rounded-lg border flex items-center justify-center text-xs ${view === "table" ? "bg-[var(--primary)] text-white border-[var(--primary)]" : "border-[var(--border)] hover:bg-[var(--muted)]"}`}>☰</button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-28 rounded-xl bg-[var(--muted)] animate-pulse" />)}
        </div>
      ) : !filtered.length ? (
        <EmptyState icon={Calendar} title="Tidak ada appointment" description="Belum ada appointment yang sesuai filter" />
      ) : view === "cards" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((apt) => (
            <AppointmentCard
              key={apt.id}
              appointment={apt}
              onClick={() => router.push(`/appointments/${apt.id}`)}
            />
          ))}
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={filtered}
          onRowClick={(row) => router.push(`/appointments/${row.id}`)}
        />
      )}

      <Pagination page={page} total={data?.total ?? 0} perPage={20} onPage={setPage} />
    </div>
  )
}
