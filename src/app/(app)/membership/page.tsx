'use client'

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, Crown, Star, Award, Zap, Users } from "lucide-react"
import { PageHeader, DataTable, SearchInput, Pagination, StatCard, type Column } from "@/components/shared"
import { Button, Badge, Progress, Card, CardContent } from "@/components/ui"
import { formatDate, formatCurrency } from "@/lib/utils"
import { MEMBERSHIP_TIER_CONFIG } from "@/lib/constants"
import type { Membership, MembershipTier, Owner } from "@/types"
import { MOCK_MEMBERSHIPS } from "@/lib/mock-data"
import { MOCK_OWNERS } from "@/lib/mock-data"

type MembershipWithOwner = Membership & { owner?: Owner; next_tier_points?: number }

const TIER_ICONS: Record<MembershipTier, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  bronze: Award,
  silver: Star,
  gold: Crown,
  platinum: Zap,
}

const NEXT_TIER_POINTS: Record<MembershipTier, number> = { bronze: 1000, silver: 5000, gold: 10000, platinum: 0 }

const MOCK_MEMBERS: MembershipWithOwner[] = MOCK_MEMBERSHIPS.map(m => ({
  ...m,
  owner: MOCK_OWNERS.find(o => o.id === m.owner_id),
  next_tier_points: NEXT_TIER_POINTS[m.tier],
}))

export default function MembershipPage() {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [tierFilter, setTierFilter] = useState<MembershipTier | "">("")
  const [page, setPage] = useState(1)

  const filtered = MOCK_MEMBERS
    .filter(m => tierFilter ? m.tier === tierFilter : true)
    .filter(m => !search || m.owner?.name?.toLowerCase().includes(search.toLowerCase()))

  const tierCounts = Object.fromEntries(
    (["bronze", "silver", "gold", "platinum"] as MembershipTier[]).map(t => [t, MOCK_MEMBERS.filter(m => m.tier === t).length])
  )

  const columns: Column<MembershipWithOwner>[] = [
    {
      key: "owner",
      header: "Member",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-[var(--muted)] flex items-center justify-center text-sm font-bold">
            {row.owner?.name?.[0]}
          </div>
          <div>
            <div className="font-medium text-sm">{row.owner?.name}</div>
            <div className="text-xs text-[var(--muted-foreground)]">{row.owner?.phone}</div>
          </div>
        </div>
      ),
    },
    {
      key: "tier",
      header: "Tier",
      cell: (row) => {
        const cfg = MEMBERSHIP_TIER_CONFIG[row.tier]
        const Icon = TIER_ICONS[row.tier]
        return (
          <div className="flex items-center gap-1.5">
            <Icon className="h-4 w-4" style={{ color: cfg.color }} />
            <span className="font-semibold text-sm" style={{ color: cfg.color }}>{cfg.label}</span>
          </div>
        )
      },
    },
    {
      key: "points",
      header: "Poin",
      cell: (row) => (
        <div>
          <div className="font-semibold text-sm">{row.points.toLocaleString("id-ID")}</div>
          {row.next_tier_points ? (
            <div className="w-24 mt-1">
              <Progress value={(row.points / row.next_tier_points) * 100} className="h-1" />
              <div className="text-xs text-[var(--muted-foreground)] mt-0.5">{row.next_tier_points.toLocaleString("id-ID")} untuk naik tier</div>
            </div>
          ) : (
            <div className="text-xs text-amber-600 font-medium">Tier Tertinggi</div>
          )}
        </div>
      ),
    },
    {
      key: "validity",
      header: "Berlaku",
      cell: (row) => (
        <div>
          <div className="text-sm">{formatDate(row.start_date)} â€“ {row.end_date ? formatDate(row.end_date) : "â€“"}</div>
          {!row.is_active && <Badge variant="gray" className="text-xs mt-0.5">Nonaktif</Badge>}
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <Badge variant={row.is_active ? "success" : "gray"}>{row.is_active ? "Aktif" : "Nonaktif"}</Badge>,
    },
  ]

  return (
    <div>
      <PageHeader title="Membership" description="Manajemen anggota & paket loyalitas">
        <Button size="sm" onClick={() => router.push("/membership/new")}>
          <Plus className="h-4 w-4" />
          Tambah Member
        </Button>
      </PageHeader>

      {/* Tier Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {(["bronze", "silver", "gold", "platinum"] as MembershipTier[]).map((tier) => {
          const cfg = MEMBERSHIP_TIER_CONFIG[tier]
          const Icon = TIER_ICONS[tier]
          return (
            <Card
              key={tier}
              className={`cursor-pointer transition-all ${tierFilter === tier ? "ring-2 ring-offset-1" : ""}`}
              style={tierFilter === tier ? { outline: `2px solid ${cfg.color}`, outlineOffset: "2px" } : {}}
              onClick={() => setTierFilter(tierFilter === tier ? "" : tier)}
            >
              <CardContent className="pt-4 pb-4 flex items-center gap-3">
                <Icon className="h-8 w-8" style={{ color: cfg.color }} />
                <div>
                  <div className="text-xl font-bold">{tierCounts[tier]}</div>
                  <div className="text-xs text-[var(--muted-foreground)]">{cfg.label}</div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="flex items-center gap-2 mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Cari nama member..." className="max-w-sm" />
        {tierFilter && (
          <button onClick={() => setTierFilter("")} className="px-2 py-1 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
            Hapus filter
          </button>
        )}
      </div>

      <DataTable<MembershipWithOwner>
        columns={columns}
        data={filtered}
        onRowClick={(row) => router.push(`/membership/${row.id}`)}
        emptyMessage="Tidak ada data membership"
      />
      <Pagination page={page} total={filtered.length} perPage={20} onPage={setPage} />
    </div>
  )
}

