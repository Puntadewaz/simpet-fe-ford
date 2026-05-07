'use client'

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, Printer, CreditCard, CheckCircle2, Clock, XCircle } from "lucide-react"
import { PageHeader, DataTable, SearchInput, Pagination, StatCard, type Column } from "@/components/shared"
import { Button, Badge } from "@/components/ui"
import { StatusBadge } from "@/components/StatusBadge"
import { formatDate, formatCurrency } from "@/lib/utils"
import { BILLING_STATUS_CONFIG } from "@/lib/constants"
import type { Invoice, BillingStatus } from "@/types"
import { MOCK_INVOICES } from "@/lib/mock-data"

const STATUS_TABS: { label: string; value: BillingStatus | "" }[] = [
  { label: "Semua", value: "" },
  { label: "Belum Bayar", value: "unpaid" },
  { label: "Sebagian", value: "partial" },
  { label: "Lunas", value: "paid" },
  { label: "Refund", value: "refunded" },
]

export default function BillingPage() {
  const router = useRouter()
  const [statusFilter, setStatusFilter] = useState<BillingStatus | "">("")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)

  const filtered = MOCK_INVOICES
    .filter(inv => statusFilter ? inv.status === statusFilter : true)
    .filter(inv => !search || inv.invoice_number.toLowerCase().includes(search.toLowerCase()) || inv.owner?.name?.toLowerCase().includes(search.toLowerCase()))

  const totalRevenue = MOCK_INVOICES.filter(i => i.status === "paid").reduce((s, i) => s + i.total, 0)
  const totalUnpaid = MOCK_INVOICES.filter(i => i.status === "unpaid").reduce((s, i) => s + i.total, 0)
  const paidCount = MOCK_INVOICES.filter(i => i.status === "paid").length
  const unpaidCount = MOCK_INVOICES.filter(i => i.status === "unpaid").length

  const columns: Column<Invoice>[] = [
    {
      key: "invoice_no",
      header: "Invoice",
      cell: (row) => (
        <div>
          <div className="font-mono font-semibold text-sm">{row.invoice_number}</div>
          <div className="text-xs text-[var(--muted-foreground)]">{formatDate(row.created_at)}</div>
        </div>
      ),
    },
    {
      key: "owner",
      header: "Pemilik",
      cell: (row) => (
        <div>
          <div className="font-medium text-sm">{row.owner?.name}</div>
          <div className="text-xs text-[var(--muted-foreground)]">{row.owner?.phone}</div>
        </div>
      ),
    },
    {
      key: "items",
      header: "Item",
      cell: (row) => <span className="text-sm">{row.items?.length} item</span>,
    },
    {
      key: "total",
      header: "Total",
      cell: (row) => <span className="font-semibold text-sm">{formatCurrency(row.total)}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge type="billing" status={row.status} dot />,
    },
    {
      key: "actions",
      header: "",
      width: "100px",
      cell: (row) => (
        <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
          <button title="Print" className="h-8 w-8 rounded border flex items-center justify-center hover:bg-[var(--muted)] transition-colors">
            <Printer className="h-3.5 w-3.5" />
          </button>
          {row.status === "unpaid" && (
            <button title="Bayar" className="h-8 px-2 rounded border border-[var(--primary)] text-[var(--primary)] flex items-center gap-1 text-xs font-medium hover:bg-blue-50 transition-colors">
              <CreditCard className="h-3 w-3" />
              Bayar
            </button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="Billing & Pembayaran" description="Manajemen invoice & transaksi klinik">
        <Button size="sm" onClick={() => router.push("/billing/new")}>
          <Plus className="h-4 w-4" />
          Invoice Baru
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Revenue Lunas" value={formatCurrency(totalRevenue)} icon={CheckCircle2} color="emerald" />
        <StatCard title="Belum Terbayar" value={formatCurrency(totalUnpaid)} icon={Clock} color="amber" />
        <StatCard title="Lunas" value={paidCount} icon={CheckCircle2} color="blue" />
        <StatCard title="Menunggu" value={unpaidCount} icon={XCircle} color="red" />
      </div>

      <div className="flex items-center gap-2 mb-4 flex-wrap">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              statusFilter === tab.value ? "bg-[var(--primary)] text-white" : "bg-white border border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
        <SearchInput value={search} onChange={setSearch} placeholder="Cari invoice, pemilik..." className="ml-auto max-w-xs" />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        onRowClick={(row) => router.push(`/billing/${row.id}`)}
        emptyMessage="Tidak ada data invoice"
      />
      <Pagination page={page} total={filtered.length} perPage={20} onPage={setPage} />
    </div>
  )
}

