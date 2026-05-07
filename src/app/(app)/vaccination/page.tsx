'use client'

import React, { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { Syringe, Plus, AlertTriangle, CheckCircle2, Clock, ChevronRight } from "lucide-react"
import { PageHeader, SearchInput, DataTable, Pagination, EmptyState, type Column } from "@/components/shared"
import { Button, Badge } from "@/components/ui"
import { VaccineBadge } from "@/components/VaccineBadge"
import { StatusBadge } from "@/components/StatusBadge"
import { formatDate } from "@/lib/utils"
import type { Vaccination, VaccineStatus } from "@/types"
import { VACCINE_STATUS_CONFIG } from "@/lib/constants"
import { useRouter } from "next/navigation"
import { MOCK_VACCINATIONS } from "@/lib/mock-data"

const STATUS_TABS: { label: string; value: VaccineStatus | "" }[] = [
  { label: "Semua", value: "" },
  { label: "Overdue", value: "overdue" },
  { label: "Due", value: "due" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Completed", value: "completed" },
]

export default function VaccinationPage() {
  const router = useRouter()
  const [statusFilter, setStatusFilter] = useState<VaccineStatus | "">("")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [vaccinations, setVaccinations] = useState(MOCK_VACCINATIONS)

  const filtered = vaccinations
    .filter((v) => statusFilter ? v.status === statusFilter : true)
    .filter((v) => !search || v.pet?.name?.toLowerCase().includes(search.toLowerCase()) || v.vaccine_name.toLowerCase().includes(search.toLowerCase()))

  const handleDone = (id: string, name: string) => {
    setVaccinations(prev => prev.map(v => v.id === id ? { ...v, status: "completed" as VaccineStatus, administered_at: new Date().toISOString() } : v))
    toast.success(`Vaksin ${name} ditandai selesai`)
  }

  const columns: Column<Vaccination>[] = [
    {
      key: "pet",
      header: "Hewan",
      cell: (row) => (
        <div>
          <div className="font-medium text-sm">{row.pet?.name}</div>
          <div className="text-xs text-[var(--muted-foreground)]">{row.pet?.owner?.name}</div>
        </div>
      ),
    },
    {
      key: "vaccine",
      header: "Vaksin",
      cell: (row) => (
        <div>
          <div className="font-medium text-sm">{row.vaccine_name}</div>
          <Badge variant="secondary" className="text-xs mt-0.5">{row.vaccine_type === "vaccine" ? "Vaksin" : row.vaccine_type === "deworming" ? "Deworming" : "Flea/Tick"}</Badge>
        </div>
      ),
    },
    {
      key: "last",
      header: "Terakhir",
      cell: (row) => row.administered_at ? <span className="text-sm">{formatDate(row.administered_at)}</span> : <span className="text-sm text-[var(--muted-foreground)]">Belum pernah</span>,
    },
    {
      key: "next",
      header: "Jatuh Tempo",
      cell: (row) => row.next_due_at ? <span className="text-sm">{formatDate(row.next_due_at)}</span> : <span className="text-sm text-[var(--muted-foreground)]">-</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge type="vaccine" status={row.status} dot />,
    },
    {
      key: "action",
      header: "",
      width: "60px",
      cell: (row) => row.status !== "completed" ? (
        <Button size="sm" variant="outline" className="text-xs" onClick={(e) => { e.stopPropagation(); handleDone(row.id, row.vaccine_name) }}>
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Done
        </Button>
      ) : null,
    },
  ]

  return (
    <div>
      <PageHeader title="Vaksinasi" description="Jadwal & riwayat vaksin semua hewan">
        <Button size="sm" onClick={() => router.push("/vaccination/schedule")}>
          <Plus className="h-4 w-4" />
          Tambah Jadwal
        </Button>
      </PageHeader>

      {/* Alerts */}
      {MOCK_VACCINATIONS.filter(v => v.status === "overdue").length > 0 && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-red-700 text-sm">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <strong>{MOCK_VACCINATIONS.filter(v => v.status === "overdue").length} vaksin overdue</strong> – perlu tindakan segera
        </div>
      )}

      <div className="flex items-center gap-2 mb-4 flex-wrap">
        {STATUS_TABS.map((tab) => {
          const cfg = tab.value ? VACCINE_STATUS_CONFIG[tab.value] : null
          return (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                statusFilter === tab.value
                  ? "bg-[var(--primary)] text-white"
                  : "bg-white border border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)]"
              }`}
            >
              {tab.label}
            </button>
          )
        })}
        <SearchInput value={search} onChange={setSearch} placeholder="Cari hewan, vaksin..." className="ml-auto max-w-xs" />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        emptyMessage="Tidak ada data vaksinasi"
      />
    </div>
  )
}
