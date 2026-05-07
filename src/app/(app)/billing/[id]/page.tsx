'use client'

import React, { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import {
  ArrowLeft, Printer, CreditCard, CheckCircle2, Receipt,
  Calendar, Plus, Trash2, Pencil, Check, X,
} from "lucide-react"
import { ErrorState } from "@/components/shared"
import {
  Button, Badge, Card, CardContent, CardHeader, CardTitle,
  Skeleton, Select, Input, FormField,
} from "@/components/ui"
import { StatusBadge } from "@/components/StatusBadge"
import { formatDate, formatCurrency } from "@/lib/utils"
import { toast } from "sonner"
import { MOCK_INVOICES } from "@/lib/mock-data"
import type { Invoice, InvoiceItem, PaymentMethod } from "@/types"

const MOCK_INVOICE = MOCK_INVOICES[0]

const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "cash", label: "Tunai" },
  { value: "transfer", label: "Transfer Bank" },
  { value: "qris", label: "QRIS" },
  { value: "card", label: "Kartu Debit/Kredit" },
  { value: "wallet", label: "E-Wallet" },
]

const ITEM_TYPES = [
  { value: "service", label: "Layanan" },
  { value: "drug", label: "Obat" },
  { value: "grooming", label: "Grooming" },
  { value: "boarding", label: "Boarding" },
  { value: "package", label: "Paket" },
]
const ITEM_TYPE_LABELS: Record<string, string> = Object.fromEntries(ITEM_TYPES.map(t => [t.value, t.label]))

let itemIdCounter = 100

export default function BillingDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const { data: invoice, isLoading } = useQuery({
    queryKey: ["invoice", id],
    queryFn: () => Promise.resolve(MOCK_INVOICE),
    initialData: MOCK_INVOICE,
    staleTime: Infinity,
  })

  const [items, setItems] = useState<InvoiceItem[]>(() => invoice?.items ?? [])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editRow, setEditRow] = useState<Partial<InvoiceItem>>({})
  const [newRow, setNewRow] = useState({ name: "", type: "service" as InvoiceItem["type"], quantity: 1, unit_price: 0 })
  const [addingRow, setAddingRow] = useState(false)
  const [payAmount, setPayAmount] = useState("")
  const [payMethod, setPayMethod] = useState<PaymentMethod>("cash")
  const [paying, setPaying] = useState(false)

  if (isLoading) return <Skeleton className="h-96 w-full rounded-xl" />
  if (!invoice) return <ErrorState message="Invoice tidak ditemukan" onRetry={() => router.back()} />

  const subtotal = items.reduce((s, i) => s + i.total, 0)
  const computedTotal = Math.max(0, subtotal - invoice.discount + invoice.tax)
  const remaining = computedTotal - invoice.paid
  const isFullyPaid = invoice.status === "paid"

  // â”€â”€â”€ Item CRUD â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const startEdit = (item: InvoiceItem) => {
    setEditingId(item.id)
    setEditRow({ ...item })
  }

  const saveEdit = () => {
    if (!editRow.name || !editRow.quantity || !editRow.unit_price) {
      toast.error("Lengkapi semua field"); return
    }
    setItems(prev => prev.map(i =>
      i.id === editingId
        ? { ...i, ...editRow, total: (editRow.quantity ?? 1) * (editRow.unit_price ?? 0) }
        : i
    ))
    setEditingId(null)
    toast.success("Item diperbarui")
  }

  const cancelEdit = () => setEditingId(null)

  const deleteItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id))
    toast.success("Item dihapus")
  }

  const addItem = () => {
    if (!newRow.name || !newRow.unit_price) { toast.error("Lengkapi nama dan harga"); return }
    const item: InvoiceItem = {
      id: `item-${itemIdCounter++}`,
      name: newRow.name,
      type: newRow.type,
      quantity: newRow.quantity,
      unit_price: newRow.unit_price,
      total: newRow.quantity * newRow.unit_price,
    }
    setItems(prev => [...prev, item])
    setNewRow({ name: "", type: "service", quantity: 1, unit_price: 0 })
    setAddingRow(false)
    toast.success("Item ditambahkan")
  }

  // â”€â”€â”€ Payment â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  async function handlePayment() {
    const amount = parseFloat(payAmount)
    if (!amount || amount <= 0) { toast.error("Jumlah pembayaran tidak valid"); return }
    if (amount > remaining) { toast.error(`Jumlah melebihi sisa tagihan ${formatCurrency(remaining)}`); return }
    setPaying(true)
    await new Promise((r) => setTimeout(r, 500))
    setPaying(false)
    toast.success(`Pembayaran ${formatCurrency(amount)} via ${PAYMENT_METHODS.find(m => m.value === payMethod)?.label} berhasil`)
    setPayAmount("")
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Top bar */}
      <div className="flex items-center gap-2 sm:gap-3 mb-5 flex-wrap">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </button>
        <h1 className="font-bold text-lg">{invoice.invoice_number}</h1>
        <StatusBadge type="billing" status={invoice.status} dot />
        <div className="ml-auto flex gap-2">
          <Button variant="outline" size="sm">
            <Printer className="h-4 w-4" />
            Cetak
          </Button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 lg:gap-5 items-stretch lg:items-start">
        {/* LEFT: Invoice detail */}
        <div className="flex-1 min-w-0 space-y-4">
          {/* Owner + Pet info */}
          <Card>
            <CardContent className="pt-4 pb-4">
              <div className="flex gap-6 flex-wrap">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-full bg-[var(--primary)] text-white flex items-center justify-center font-bold flex-shrink-0">
                    {invoice.owner?.name?.[0]}
                  </div>
                  <div>
                    <div className="font-semibold">{invoice.owner?.name}</div>
                    <div className="text-xs text-[var(--muted-foreground)]">{invoice.owner?.phone}</div>
                  </div>
                </div>
                {invoice.pet && (
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold flex-shrink-0">
                      {invoice.pet.name[0]}
                    </div>
                    <div>
                      <div className="font-semibold">{invoice.pet.name}</div>
                      <div className="text-xs text-[var(--muted-foreground)]">{invoice.pet.species} Â· {invoice.pet.breed}</div>
                    </div>
                  </div>
                )}
                <div className="ml-auto text-right text-sm text-[var(--muted-foreground)]">
                  <div className="flex items-center gap-1 justify-end"><Calendar className="h-3.5 w-3.5" />{formatDate(invoice.created_at)}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Items table with CRUD */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-[var(--primary)]" />
                  Item Tagihan
                </CardTitle>
                {!isFullyPaid && (
                  <Button size="sm" variant="outline" onClick={() => setAddingRow(true)} disabled={addingRow}>
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Item
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)] text-xs">
                    <th className="text-left py-2 font-semibold">Item</th>
                    <th className="text-center py-2 font-semibold w-20">Tipe</th>
                    <th className="text-center py-2 font-semibold w-16">Qty</th>
                    <th className="text-right py-2 font-semibold w-28">Harga Satuan</th>
                    <th className="text-right py-2 font-semibold w-28">Total</th>
                    {!isFullyPaid && <th className="w-16" />}
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) =>
                    editingId === item.id ? (
                      <tr key={item.id} className="border-b border-[var(--border)] bg-[var(--muted)]">
                        <td className="py-1.5 pr-1">
                          <Input
                            value={editRow.name ?? ""}
                            onChange={e => setEditRow(p => ({ ...p, name: e.target.value }))}
                            className="h-7 text-xs"
                          />
                        </td>
                        <td className="py-1.5 px-1">
                          <Select
                            value={editRow.type ?? "service"}
                            onChange={e => setEditRow(p => ({ ...p, type: e.target.value as InvoiceItem["type"] }))}
                            className="h-7 text-xs"
                          >
                            {ITEM_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                          </Select>
                        </td>
                        <td className="py-1.5 px-1">
                          <Input
                            type="number" min="1" value={editRow.quantity ?? 1}
                            onChange={e => setEditRow(p => ({ ...p, quantity: parseInt(e.target.value) }))}
                            className="h-7 text-xs text-center"
                          />
                        </td>
                        <td className="py-1.5 px-1">
                          <Input
                            type="number" min="0" value={editRow.unit_price ?? 0}
                            onChange={e => setEditRow(p => ({ ...p, unit_price: parseFloat(e.target.value) }))}
                            className="h-7 text-xs text-right"
                          />
                        </td>
                        <td className="py-1.5 text-right font-semibold text-xs">
                          {formatCurrency((editRow.quantity ?? 1) * (editRow.unit_price ?? 0))}
                        </td>
                        <td className="py-1.5 pl-1">
                          <div className="flex gap-1">
                            <button onClick={saveEdit} className="h-7 w-7 rounded bg-emerald-100 text-emerald-700 flex items-center justify-center hover:bg-emerald-200">
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button onClick={cancelEdit} className="h-7 w-7 rounded bg-[var(--muted)] text-[var(--muted-foreground)] flex items-center justify-center hover:bg-red-50 hover:text-red-600">
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      <tr key={item.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--muted)] transition-colors">
                        <td className="py-2.5 font-medium">{item.name}</td>
                        <td className="py-2.5 text-center">
                          <Badge variant="secondary" className="text-[10px]">{ITEM_TYPE_LABELS[item.type] ?? item.type}</Badge>
                        </td>
                        <td className="py-2.5 text-center text-[var(--muted-foreground)]">{item.quantity}</td>
                        <td className="py-2.5 text-right text-[var(--muted-foreground)]">{formatCurrency(item.unit_price)}</td>
                        <td className="py-2.5 text-right font-semibold">{formatCurrency(item.total)}</td>
                        {!isFullyPaid && (
                          <td className="py-2.5">
                            <div className="flex gap-1 justify-end">
                              <button onClick={() => startEdit(item)} className="h-6 w-6 rounded flex items-center justify-center hover:bg-blue-50 hover:text-[var(--primary)] transition-colors">
                                <Pencil className="h-3 w-3" />
                              </button>
                              <button onClick={() => deleteItem(item.id)} className="h-6 w-6 rounded flex items-center justify-center hover:bg-red-50 hover:text-red-600 transition-colors">
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    )
                  )}

                  {/* New row input */}
                  {addingRow && (
                    <tr className="border-b border-[var(--border)] bg-blue-50">
                      <td className="py-1.5 pr-1">
                        <Input
                          value={newRow.name}
                          onChange={e => setNewRow(p => ({ ...p, name: e.target.value }))}
                          placeholder="Nama item..."
                          className="h-7 text-xs"
                        />
                      </td>
                      <td className="py-1.5 px-1">
                        <Select
                          value={newRow.type}
                          onChange={e => setNewRow(p => ({ ...p, type: e.target.value as InvoiceItem["type"] }))}
                          className="h-7 text-xs"
                        >
                          {ITEM_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                        </Select>
                      </td>
                      <td className="py-1.5 px-1">
                        <Input
                          type="number" min="1" value={newRow.quantity}
                          onChange={e => setNewRow(p => ({ ...p, quantity: parseInt(e.target.value) }))}
                          className="h-7 text-xs text-center"
                        />
                      </td>
                      <td className="py-1.5 px-1">
                        <Input
                          type="number" min="0" value={newRow.unit_price}
                          onChange={e => setNewRow(p => ({ ...p, unit_price: parseFloat(e.target.value) }))}
                          className="h-7 text-xs text-right"
                        />
                      </td>
                      <td className="py-1.5 text-right text-xs font-semibold">
                        {formatCurrency(newRow.quantity * newRow.unit_price)}
                      </td>
                      <td className="py-1.5 pl-1">
                        <div className="flex gap-1">
                          <button onClick={addItem} className="h-7 w-7 rounded bg-emerald-100 text-emerald-700 flex items-center justify-center hover:bg-emerald-200">
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => setAddingRow(false)} className="h-7 w-7 rounded bg-[var(--muted)] text-[var(--muted-foreground)] flex items-center justify-center hover:bg-red-50 hover:text-red-600">
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="mt-4 space-y-1.5 text-sm border-t border-[var(--border)] pt-3">
                <div className="flex justify-between text-[var(--muted-foreground)]">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                {invoice.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Diskon</span>
                    <span>â€“ {formatCurrency(invoice.discount)}</span>
                  </div>
                )}
                {invoice.tax > 0 && (
                  <div className="flex justify-between text-[var(--muted-foreground)]">
                    <span>Pajak</span>
                    <span>{formatCurrency(invoice.tax)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base pt-1 border-t border-[var(--border)]">
                  <span>Total</span>
                  <span>{formatCurrency(computedTotal)}</span>
                </div>
                {invoice.paid > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Sudah Dibayar</span>
                    <span>â€“ {formatCurrency(invoice.paid)}</span>
                  </div>
                )}
                {!isFullyPaid && remaining > 0 && (
                  <div className="flex justify-between font-bold text-red-600 text-base">
                    <span>Sisa Tagihan</span>
                    <span>{formatCurrency(remaining)}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Payment history */}
          {invoice.payments && invoice.payments.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-[var(--primary)]" />
                  Riwayat Pembayaran
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {invoice.payments.map((pay) => (
                  <div key={pay.id} className="flex items-center gap-3 p-2 bg-[var(--muted)] rounded-lg">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">{PAYMENT_METHODS.find(m => m.value === pay.method)?.label ?? pay.method}</div>
                      {pay.reference && <div className="text-xs text-[var(--muted-foreground)]">Ref: {pay.reference}</div>}
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-sm">{formatCurrency(pay.amount)}</div>
                      <div className="text-xs text-[var(--muted-foreground)]">{formatDate(pay.paid_at)}</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* RIGHT: Payment action panel */}
        {!isFullyPaid && (
          <div className="w-full lg:w-72 lg:flex-shrink-0 lg:sticky lg:top-4">
            <Card className="border-[var(--primary)]">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-[var(--primary)]" />
                  Proses Pembayaran
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-center">
                  <div className="text-xs text-red-600 mb-1">Sisa Tagihan</div>
                  <div className="text-2xl font-bold text-red-700">{formatCurrency(remaining)}</div>
                </div>

                <FormField label="Metode Pembayaran">
                  <Select value={payMethod} onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}>
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                  </Select>
                </FormField>

                <FormField label="Jumlah Pembayaran">
                  <Input
                    type="number"
                    placeholder={`Maks. ${formatCurrency(remaining)}`}
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                  />
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    onClick={() => setPayAmount(String(remaining))}
                    className="h-8 rounded-lg border text-xs font-medium hover:bg-[var(--muted)] transition-colors"
                  >
                    Lunas
                  </button>
                  {[50000, 100000, 200000].map((amt) => amt <= remaining && (
                    <button
                      key={amt}
                      onClick={() => setPayAmount(String(amt))}
                      className="h-8 rounded-lg border text-xs font-medium hover:bg-[var(--muted)] transition-colors"
                    >
                      {formatCurrency(amt)}
                    </button>
                  ))}
                </div>

                <Button className="w-full" disabled={paying || !payAmount} onClick={handlePayment}>
                  <CreditCard className="h-4 w-4" />
                  {paying ? "Memproses..." : "Proses Pembayaran"}
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {isFullyPaid && (
          <div className="w-full lg:w-72 lg:flex-shrink-0 lg:sticky lg:top-4">
            <Card>
              <CardContent className="pt-5 pb-5 flex flex-col items-center gap-3 text-center">
                <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                </div>
                <div className="font-bold text-emerald-700">Invoice Lunas</div>
                <div className="text-xs text-[var(--muted-foreground)]">Dibayar: {formatCurrency(invoice.paid)}</div>
                <Button variant="outline" size="sm" className="w-full">
                  <Printer className="h-4 w-4" />
                  Cetak Struk
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
