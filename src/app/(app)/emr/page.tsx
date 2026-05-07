'use client'

import React, { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Plus, FileText, ChevronRight, Search, PawPrint } from "lucide-react"
import { emrService } from "@/services/emr.service"
import { PageHeader, SearchInput, DataTable, Pagination, EmptyState, type Column } from "@/components/shared"
import { Button, Badge } from "@/components/ui"
import { formatDate, formatDateTime } from "@/lib/utils"
import type { EMR } from "@/types"
import { useRouter } from "next/navigation"
import { MOCK_EMRS } from "@/lib/mock-data"

export default function EMRPage() {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ["emr", { search, page }],
    queryFn: () => Promise.resolve({ data: MOCK_EMRS, total: MOCK_EMRS.length, page: 1, per_page: 20, last_page: 1 }),
    initialData: { data: MOCK_EMRS, total: MOCK_EMRS.length, page: 1, per_page: 20, last_page: 1 },
    staleTime: Infinity,
  })

  const columns: Column<EMR>[] = [
    {
      key: "pet",
      header: "Hewan",
      cell: (row) => (
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center">
            <PawPrint className="h-4 w-4 text-orange-500" />
          </div>
          <div>
            <div className="font-medium text-sm">{row.pet?.name}</div>
            <div className="text-xs text-[var(--muted-foreground)]">{row.pet?.species} · {row.pet?.breed}</div>
          </div>
        </div>
      ),
    },
    {
      key: "visit",
      header: "Kunjungan",
      cell: (row) => <span className="text-sm">{formatDate(row.visit_date)}</span>,
    },
    {
      key: "complaint",
      header: "Keluhan Utama",
      cell: (row) => <span className="text-sm">{row.chief_complaint}</span>,
    },
    {
      key: "assessment",
      header: "Diagnosa",
      cell: (row) => <span className="text-sm text-[var(--muted-foreground)]">{row.assessment ?? "-"}</span>,
    },
    {
      key: "doctor",
      header: "Dokter",
      cell: (row) => <span className="text-sm">{row.doctor?.name}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => (
        <Badge variant={row.status === "finalized" ? "success" : "warning"}>
          {row.status === "finalized" ? "Finalized" : "Draft"}
        </Badge>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="Rekam Medis (EMR)" description="Electronic Medical Records semua pasien">
        <Button size="sm" onClick={() => router.push("/emr/new")}>
          <Plus className="h-4 w-4" />
          Buat EMR
        </Button>
      </PageHeader>

      <div className="mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Cari hewan, pemilik, diagnosa..." className="max-w-sm" />
      </div>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        loading={isLoading}
        onRowClick={(row) => router.push(`/emr/${row.id}`)}
        emptyMessage="Belum ada rekam medis"
      />

      <Pagination page={page} total={data?.total ?? 0} perPage={20} onPage={setPage} />
    </div>
  )
}
