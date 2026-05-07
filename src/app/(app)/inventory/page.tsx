'use client'

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, AlertTriangle, TrendingDown, Package, ArrowDown, ArrowUp } from "lucide-react"
import { PageHeader, DataTable, SearchInput, Pagination, StatCard, type Column } from "@/components/shared"
import { Button, Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui"
import { formatDate, formatCurrency } from "@/lib/utils"
import type { InventoryItem, StockMovement } from "@/types"

const CATEGORIES = ["Semua", "food", "accessories", "medical_supplies", "grooming_supplies"]

const CATEGORY_LABELS: Record<string, string> = {
  food: "Pakan", accessories: "Aksesoris", medical_supplies: "Medis", grooming_supplies: "Grooming"
}

import { MOCK_INVENTORY_ITEMS as MOCK_ITEMS, MOCK_STOCK_MOVEMENTS as MOCK_MOVEMENTS } from "@/lib/mock-data"

export default function InventoryPage() {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("Semua")
  const [page, setPage] = useState(1)

  const lowStockItems = MOCK_ITEMS.filter(i => i.stock <= i.min_stock)
  const filtered = MOCK_ITEMS
    .filter(i => category === "Semua" || i.category === category)    .filter(i => !search || i.name.toLowerCase().includes(search.toLowerCase()))

  const columns: Column<InventoryItem>[] = [
    {
      key: "name",
      header: "Item",
      cell: (row) => (
        <div>
          <div className="font-medium text-sm">{row.name}</div>
          <div className="text-xs text-[var(--muted-foreground)]">{row.sku} Â· {row.warehouse}</div>
        </div>
      ),
    },
    { key: "category", header: "Kategori", cell: (row) => <Badge variant="secondary">{CATEGORY_LABELS[row.category] || row.category}</Badge> },
    {
      key: "stock",
      header: "Stok",
      cell: (row) => (
        <div className="flex items-center gap-1.5">
          <span className={`font-semibold ${row.stock <= row.min_stock ? "text-red-600" : ""}`}>{row.stock}</span>
          <span className="text-xs text-[var(--muted-foreground)]">{row.unit}</span>
          {row.stock <= row.min_stock && <AlertTriangle className="h-3.5 w-3.5 text-red-500" />}
        </div>
      ),
    },
    { key: "price", header: "Harga Beli", cell: (row) => <span className="text-sm">{formatCurrency(row.price)}/{row.unit}</span> },
    {
      key: "actions",
      header: "",
      width: "100px",
      cell: (row) => (
        <div className="flex gap-1">
          <button className="h-7 w-7 rounded border flex items-center justify-center hover:bg-emerald-50 hover:border-emerald-500" title="Stok masuk">
            <ArrowDown className="h-3 w-3 text-emerald-600" />
          </button>
          <button className="h-7 w-7 rounded border flex items-center justify-center hover:bg-red-50 hover:border-red-500" title="Stok keluar">
            <ArrowUp className="h-3 w-3 text-red-600" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="Inventori" description="Stok peralatan & bahan habis pakai">
        <Button size="sm" onClick={() => router.push("/inventory/new")}>
          <Plus className="h-4 w-4" />
          Tambah Item
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Item" value={MOCK_ITEMS.length} icon={Package} />
        <StatCard title="Stok Menipis" value={lowStockItems.length} icon={AlertTriangle} color="red" />
        <StatCard title="Nilai Total" value={formatCurrency(MOCK_ITEMS.reduce((s, i) => s + i.stock * i.price, 0))} icon={Package} color="blue" />
        <StatCard title="Pergerakan Hari Ini" value={MOCK_MOVEMENTS.length} icon={TrendingDown} color="amber" />
      </div>

      {lowStockItems.length > 0 && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-red-700 text-sm">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <strong>{lowStockItems.length} item</strong> di bawah stok minimum â€“ {lowStockItems.slice(0, 3).map(i => i.name).join(", ")}
        </div>
      )}

      <div className="flex items-center gap-2 mb-4 flex-wrap">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              category === cat ? "bg-[var(--primary)] text-white" : "bg-white border border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)]"
            }`}
          >
            {cat}
          </button>
        ))}
        <SearchInput value={search} onChange={setSearch} placeholder="Cari item..." className="ml-auto max-w-xs" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <DataTable columns={columns} data={filtered} emptyMessage="Tidak ada data inventori" />
          <Pagination page={page} total={filtered.length} perPage={20} onPage={setPage} />
        </div>

        {/* Recent Movements */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Pergerakan Terbaru</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {MOCK_MOVEMENTS.map((mov) => (
                <div key={mov.id} className="flex items-start gap-2.5 py-1.5 border-b border-[var(--border)] last:border-0">
                  <div className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 ${
                    mov.type === "in" ? "bg-emerald-100 text-emerald-600" : mov.type === "out" ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600"
                  }`}>
                    {mov.type === "in" ? <ArrowDown className="h-3.5 w-3.5" /> : <ArrowUp className="h-3.5 w-3.5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium truncate">{mov.item?.name}</div>
                    <div className="text-xs text-[var(--muted-foreground)]">{mov.notes}</div>
                  </div>
                  <div className={`text-xs font-semibold shrink-0 ${mov.quantity > 0 ? "text-emerald-600" : "text-red-600"}`}>
                    {mov.quantity > 0 ? "+" : ""}{mov.quantity}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

