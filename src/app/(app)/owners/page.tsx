'use client'

import React, { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Plus, Phone, Mail, MapPin, AlertTriangle, Star, ChevronRight } from "lucide-react"
import { ownerService } from "@/services/owner.service"
import { PageHeader, SearchInput, DataTable, Pagination, EmptyState, ErrorState, StatCard, type Column } from "@/components/shared"
import { Button, Badge, Avatar } from "@/components/ui"
import { formatDate, initials, truncate, debounce } from "@/lib/utils"
import { MEMBERSHIP_TIER_CONFIG } from "@/lib/constants"
import type { Owner } from "@/types"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { MOCK_OWNERS } from "@/lib/mock-data"

export default function OwnersPage() {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["owners", { search, page }],
    queryFn: () => Promise.resolve({ data: MOCK_OWNERS, total: MOCK_OWNERS.length, page: 1, per_page: 20, last_page: 1 }),
    initialData: { data: MOCK_OWNERS, total: MOCK_OWNERS.length, page: 1, per_page: 20, last_page: 1 },
    staleTime: Infinity,
  })

  const columns: Column<Owner>[] = [
    {
      key: "name",
      header: "Pemilik",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <Avatar src={undefined} fallback={initials(row.name)} size="sm" />
          <div>
            <div className="font-medium flex items-center gap-1.5">
              {row.name}
              {row.is_blacklisted && <AlertTriangle className="h-3 w-3 text-red-500" />}
            </div>
            <div className="text-xs text-[var(--muted-foreground)]">{row.phone}</div>
          </div>
        </div>
      ),
    },
    {
      key: "contact",
      header: "Kontak",
      cell: (row) => (
        <div className="space-y-0.5">
          {row.email && <div className="flex items-center gap-1 text-xs text-[var(--muted-foreground)]"><Mail className="h-3 w-3" />{row.email}</div>}
          {row.address && <div className="flex items-center gap-1 text-xs text-[var(--muted-foreground)]"><MapPin className="h-3 w-3" />{truncate(row.address, 30)}</div>}
        </div>
      ),
    },
    {
      key: "membership",
      header: "Membership",
      cell: (row) => {
        if (!row.membership) return <span className="text-xs text-[var(--muted-foreground)]">-</span>
        const cfg = MEMBERSHIP_TIER_CONFIG[row.membership.tier]
        return (
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${cfg.bg} ${cfg.color} ${cfg.border}`}>
            <Star className="h-3 w-3" />
            {cfg.label}
          </span>
        )
      },
    },
    {
      key: "points",
      header: "Poin",
      cell: (row) => <span className="text-sm font-medium">{row.loyalty_points.toLocaleString("id-ID")}</span>,
    },
    {
      key: "joined",
      header: "Bergabung",
      cell: (row) => <span className="text-xs text-[var(--muted-foreground)]">{formatDate(row.created_at)}</span>,
    },
    {
      key: "actions",
      header: "",
      width: "48px",
      cell: (row) => (
        <Link href={`/owners/${row.id}`} onClick={(e) => e.stopPropagation()}>
          <ChevronRight className="h-4 w-4 text-[var(--muted-foreground)]" />
        </Link>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="Pemilik Hewan" description="Manajemen data pemilik">
        <Button size="sm" onClick={() => router.push("/owners/new")}>
          <Plus className="h-4 w-4" />
          Tambah Pemilik
        </Button>
      </PageHeader>

      <div className="flex items-center gap-3 mb-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari nama, telepon, email, hewan..."
          className="max-w-sm"
        />
      </div>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        loading={isLoading}
        onRowClick={(row) => router.push(`/owners/${row.id}`)}
        emptyMessage="Belum ada data pemilik"
      />

      <Pagination
        page={page}
        total={data?.total ?? 0}
        perPage={20}
        onPage={setPage}
      />
    </div>
  )
}
