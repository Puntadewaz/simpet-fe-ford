'use client'

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, AlertTriangle, Package, FlaskConical, MinusCircle } from "lucide-react"
import { PageHeader, SearchInput, DataTable, Pagination, type Column } from "@/components/shared"
import { Button, Badge, Dialog, Input, Select, Textarea, FormField } from "@/components/ui"
import { formatDate, formatCurrency } from "@/lib/utils"
import { toast } from "sonner"
import type { Drug } from "@/types"
import { MOCK_DRUGS } from "@/lib/mock-data"

// â”€â”€â”€ Stok Opname Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function StokOpnameModal({ drug, open, onClose, onSave }: {
  drug: Drug | null; open: boolean; onClose: () => void
  onSave: (id: string, adj: number, notes: string) => void
}) {
  const [physicalCount, setPhysicalCount] = useState(String(drug?.stock ?? 0))
  const [notes, setNotes] = useState("")
  if (!drug) return null
  const diff = parseInt(physicalCount || "0") - drug.stock
  return (
    <Dialog open={open} onClose={onClose} title="Stok Opname">
      <div className="space-y-4">
        <div className="p-3 bg-[var(--muted)] rounded-lg text-sm">
          <div className="font-semibold">{drug.name}</div>
          <div className="text-[var(--muted-foreground)] text-xs">{drug.generic_name} Â· {drug.category}</div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div><div className="text-[var(--muted-foreground)] text-xs mb-1">Stok Sistem</div><div className="font-bold text-lg">{drug.stock} {drug.unit}</div></div>
          <div>
            <FormField label="Stok Fisik">
              <Input type="number" min="0" value={physicalCount} onChange={e => setPhysicalCount(e.target.value)} />
            </FormField>
          </div>
        </div>
        {diff !== 0 && (
          <div className={`text-sm p-2.5 rounded-lg font-medium ${diff > 0 ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
            Selisih: {diff > 0 ? "+" : ""}{diff} {drug.unit}
          </div>
        )}
        <FormField label="Catatan">
          <Textarea rows={2} placeholder="Alasan penyesuaian..." value={notes} onChange={e => setNotes(e.target.value)} />
        </FormField>
        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={() => { onSave(drug.id, parseInt(physicalCount || "0"), notes); onClose() }}>Simpan Opname</Button>
        </div>
      </div>
    </Dialog>
  )
}

// â”€â”€â”€ Dispensing Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function DispensingModal({ drug, open, onClose, onDispense }: {
  drug: Drug | null; open: boolean; onClose: () => void
  onDispense: (id: string, qty: number, notes: string) => void
}) {
  const [qty, setQty] = useState("1")
  const [patientName, setPatientName] = useState("")
  const [notes, setNotes] = useState("")
  if (!drug) return null
  return (
    <Dialog open={open} onClose={onClose} title="Dispensing Obat">
      <div className="space-y-4">
        <div className="p-3 bg-[var(--muted)] rounded-lg text-sm">
          <div className="font-semibold">{drug.name}</div>
          <div className="text-[var(--muted-foreground)] text-xs">{drug.category} Â· Stok: {drug.stock} {drug.unit}</div>
        </div>
        <FormField label="Nama Pasien / Pemilik">
          <Input value={patientName} onChange={e => setPatientName(e.target.value)} placeholder="Nama pasien atau pemilik" />
        </FormField>
        <FormField label="Jumlah Dispensing" required>
          <Input
            type="number" min="1" max={drug.stock}
            value={qty} onChange={e => setQty(e.target.value)}
          />
        </FormField>
        <FormField label="Catatan">
          <Textarea rows={2} placeholder="Instruksi penggunaan, catatan khusus..." value={notes} onChange={e => setNotes(e.target.value)} />
        </FormField>
        <div className="p-3 bg-[var(--muted)] rounded-lg text-sm flex justify-between">
          <span>Total nilai</span>
          <span className="font-bold">{formatCurrency(drug.price * parseInt(qty || "0"))}</span>
        </div>
        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button
            onClick={() => {
              if (parseInt(qty) > drug.stock) { toast.error("Jumlah melebihi stok"); return }
              onDispense(drug.id, parseInt(qty), notes); onClose()
            }}
          >
            <MinusCircle className="h-4 w-4" />
            Dispensing
          </Button>
        </div>
      </div>
    </Dialog>
  )
}

// â”€â”€â”€ Page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export default function PharmacyPage() {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [drugs, setDrugs] = useState(MOCK_DRUGS)
  const [dispensingDrug, setDispensingDrug] = useState<Drug | null>(null)
  const [opnameDrug, setOpnameDrug] = useState<Drug | null>(null)
  const [opnameOpen, setOpnameOpen] = useState(false)

  const filtered = drugs.filter(d =>
    !search || d.name.toLowerCase().includes(search.toLowerCase()) || d.category?.toLowerCase().includes(search.toLowerCase())
  )
  const lowStock = drugs.filter(d => d.stock <= d.min_stock).length

  const handleOpnameSave = (id: string, physical: number, notes: string) => {
    setDrugs(prev => prev.map(d => d.id === id ? { ...d, stock: physical } : d))
    toast.success("Stok opname berhasil disimpan")
  }

  const handleDispense = (id: string, qty: number, notes: string) => {
    setDrugs(prev => prev.map(d => d.id === id ? { ...d, stock: Math.max(0, d.stock - qty) } : d))
    toast.success(`Dispensing ${qty} unit berhasil`)
  }

  const columns: Column<Drug>[] = [
    {
      key: "name",
      header: "Obat",
      cell: (row) => (
        <div>
          <div className="font-medium text-sm">{row.name}</div>
          <div className="text-xs text-[var(--muted-foreground)]">{row.generic_name} Â· {row.category}</div>
        </div>
      ),
    },
    {
      key: "stock",
      header: "Stok",
      cell: (row) => (
        <div className="flex items-center gap-1.5">
          <span className={`font-semibold text-sm ${row.stock <= row.min_stock ? "text-red-600" : "text-[var(--foreground)]"}`}>
            {row.stock}
          </span>
          <span className="text-xs text-[var(--muted-foreground)]">{row.unit}</span>
          {row.stock <= row.min_stock && <AlertTriangle className="h-3.5 w-3.5 text-red-500" />}
        </div>
      ),
    },
    {
      key: "price",
      header: "Harga",
      cell: (row) => <span className="text-sm">{formatCurrency(row.price)}/{row.unit}</span>,
    },
    {
      key: "expiry",
      header: "Kadaluarsa",
      cell: (row) => row.expiry_date ? (
        <span className={`text-sm ${new Date(row.expiry_date) < new Date(Date.now() + 30 * 86400000) ? "text-amber-600 font-medium" : ""}`}>
          {formatDate(row.expiry_date)}
        </span>
      ) : <span className="text-[var(--muted-foreground)]">-</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <Badge variant={row.is_active ? "success" : "gray"}>{row.is_active ? "Aktif" : "Nonaktif"}</Badge>,
    },
    {
      key: "actions",
      header: "",
      width: "80px",
      cell: (row) => (
        <Button
          size="sm" variant="outline" className="text-xs"
          onClick={(e) => { e.stopPropagation(); setDispensingDrug(row) }}
        >
          Dispensing
        </Button>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="Farmasi" description="Manajemen obat, stok & dispensing">
        <Button variant="outline" size="sm" onClick={() => { setOpnameDrug(filtered[0] ?? null); setOpnameOpen(true) }}>
          <Package className="h-4 w-4" />
          Stok Opname
        </Button>
        <Button size="sm" onClick={() => router.push("/pharmacy/drugs/new")}>
          <Plus className="h-4 w-4" />
          Tambah Obat
        </Button>
      </PageHeader>

      {lowStock > 0 && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-red-700 text-sm">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <strong>{lowStock} obat</strong> di bawah stok minimum â€“ perlu reorder
        </div>
      )}

      <div className="mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Cari nama obat, kategori..." className="max-w-sm" />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        onRowClick={(row) => { setOpnameDrug(row); setOpnameOpen(true) }}
        emptyMessage="Belum ada data obat"
      />

      <Pagination page={page} total={filtered.length} perPage={20} onPage={setPage} />

      <StokOpnameModal
        drug={opnameDrug}
        open={opnameOpen}
        onClose={() => setOpnameOpen(false)}
        onSave={handleOpnameSave}
      />
      <DispensingModal
        drug={dispensingDrug}
        open={!!dispensingDrug}
        onClose={() => setDispensingDrug(null)}
        onDispense={handleDispense}
      />
    </div>
  )
}

