'use client'

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { ArrowLeft, Receipt, Plus, Trash2 } from "lucide-react"
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Textarea, Select, FormField } from "@/components/ui"
import { formatCurrency } from "@/lib/utils"
import { MOCK_OWNERS, MOCK_PETS } from "@/lib/mock-data"
import type { InvoiceItem } from "@/types"

const ITEM_TYPES = [
  { value: "service", label: "Layanan" },
  { value: "drug", label: "Obat" },
  { value: "grooming", label: "Grooming" },
  { value: "boarding", label: "Boarding" },
  { value: "package", label: "Paket" },
]

const headerSchema = z.object({
  owner_id: z.string().min(1, "Pilih pemilik"),
  pet_id: z.string().optional(),
  notes: z.string().optional(),
})
type HeaderData = z.infer<typeof headerSchema>

const itemSchema = z.object({
  name: z.string().min(1, "Nama item wajib diisi"),
  type: z.enum(["service", "drug", "grooming", "boarding", "package"]),
  quantity: z.number({ error: "Masukkan angka" }).int().positive(),
  unit_price: z.number({ error: "Masukkan angka" }).positive(),
})
type ItemFormData = z.infer<typeof itemSchema>

let itemIdCounter = 1

export default function NewInvoicePage() {
  const router = useRouter()
  const [items, setItems] = useState<InvoiceItem[]>([])
  const [discount, setDiscount] = useState(0)

  const { register: regHeader, watch: watchHeader, handleSubmit: handleHeaderSubmit, formState: { errors: headerErrors } } = useForm<HeaderData>({
    resolver: zodResolver(headerSchema),
  })
  const { register: regItem, handleSubmit: handleItemSubmit, reset: resetItem, formState: { errors: itemErrors } } = useForm<ItemFormData>({
    resolver: zodResolver(itemSchema),
    defaultValues: { quantity: 1, unit_price: 0, type: "service" },
  })

  const selectedOwner = MOCK_OWNERS.find(o => o.id === watchHeader("owner_id"))
  const ownerPets = MOCK_PETS.filter(p => p.owner_id === watchHeader("owner_id"))
  const subtotal = items.reduce((s, i) => s + i.total, 0)
  const total = Math.max(0, subtotal - discount)

  const addItem = (data: ItemFormData) => {
    const newItem: InvoiceItem = {
      id: `item-${itemIdCounter++}`,
      name: data.name,
      type: data.type,
      quantity: data.quantity,
      unit_price: data.unit_price,
      total: data.quantity * data.unit_price,
    }
    setItems(prev => [...prev, newItem])
    resetItem({ quantity: 1, unit_price: 0, type: "service" })
  }

  const removeItem = (id: string) => setItems(prev => prev.filter(i => i.id !== id))

  const onSubmit = async (_data: HeaderData) => {
    if (items.length === 0) { toast.error("Tambah minimal 1 item tagihan"); return }
    await new Promise((r) => setTimeout(r, 400))
    toast.success("Invoice berhasil dibuat")
    router.push("/billing")
  }

  return (
    <div className="max-w-3xl mx-auto">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] mb-5"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </button>

      <div className="space-y-4">
        {/* Header */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5 text-[var(--primary)]" />
              Invoice Baru
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Pemilik" required error={headerErrors.owner_id?.message}>
                <Select {...regHeader("owner_id")}>
                  <option value="">-- Pilih Pemilik --</option>
                  {MOCK_OWNERS.map((o) => (
                    <option key={o.id} value={o.id}>{o.name} Â· {o.phone}</option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Hewan" error={headerErrors.pet_id?.message}>
                <Select {...regHeader("pet_id")} disabled={!watchHeader("owner_id")}>
                  <option value="">-- Pilih Hewan (opsional) --</option>
                  {ownerPets.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.species})</option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Catatan" error={headerErrors.notes?.message} className="col-span-2">
                <Textarea {...regHeader("notes")} rows={2} placeholder="Catatan invoice..." />
              </FormField>
            </div>
          </CardContent>
        </Card>

        {/* Add item form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Tambah Item Tagihan</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleItemSubmit(addItem)} className="grid grid-cols-12 gap-2 items-end">
              <div className="col-span-4">
                <FormField label="Nama Item" required error={itemErrors.name?.message}>
                  <Input {...regItem("name")} placeholder="Nama layanan / obat..." />
                </FormField>
              </div>
              <div className="col-span-2">
                <FormField label="Tipe" error={itemErrors.type?.message}>
                  <Select {...regItem("type")}>
                    {ITEM_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </Select>
                </FormField>
              </div>
              <div className="col-span-2">
                <FormField label="Qty" required error={itemErrors.quantity?.message}>
                  <Input {...regItem("quantity", { valueAsNumber: true })} type="number" min="1" placeholder="1" />
                </FormField>
              </div>
              <div className="col-span-3">
                <FormField label="Harga Satuan" required error={itemErrors.unit_price?.message}>
                  <Input {...regItem("unit_price", { valueAsNumber: true })} type="number" min="0" placeholder="0" />
                </FormField>
              </div>
              <div className="col-span-1">
                <Button type="submit" size="sm" className="w-full">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Items table */}
        {items.length > 0 && (
          <Card>
            <CardContent className="pt-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)] text-xs">
                    <th className="text-left py-2 font-semibold">Item</th>
                    <th className="text-center py-2 font-semibold w-20">Tipe</th>
                    <th className="text-center py-2 font-semibold w-16">Qty</th>
                    <th className="text-right py-2 font-semibold w-28">Harga</th>
                    <th className="text-right py-2 font-semibold w-28">Total</th>
                    <th className="w-10" />
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id} className="border-b border-[var(--border)] last:border-0">
                      <td className="py-2.5 font-medium">{item.name}</td>
                      <td className="py-2.5 text-center text-xs text-[var(--muted-foreground)]">
                        {ITEM_TYPES.find(t => t.value === item.type)?.label}
                      </td>
                      <td className="py-2.5 text-center text-[var(--muted-foreground)]">{item.quantity}</td>
                      <td className="py-2.5 text-right text-[var(--muted-foreground)]">{formatCurrency(item.unit_price)}</td>
                      <td className="py-2.5 text-right font-semibold">{formatCurrency(item.total)}</td>
                      <td className="py-2.5 text-right">
                        <button
                          onClick={() => removeItem(item.id)}
                          className="h-7 w-7 rounded flex items-center justify-center hover:bg-red-50 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="mt-4 space-y-2 border-t border-[var(--border)] pt-3 text-sm">
                <div className="flex justify-between text-[var(--muted-foreground)]">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex items-center gap-2 justify-between">
                  <span className="text-[var(--muted-foreground)]">Diskon (Rp)</span>
                  <input
                    type="number"
                    min={0}
                    max={subtotal}
                    value={discount}
                    onChange={e => setDiscount(Math.min(subtotal, Number(e.target.value)))}
                    className="w-32 text-right border border-[var(--border)] rounded-lg px-2 py-1 text-sm bg-[var(--input)]"
                  />
                </div>
                <div className="flex justify-between font-bold text-base border-t border-[var(--border)] pt-2">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {items.length === 0 && (
          <div className="text-center py-8 text-[var(--muted-foreground)] text-sm border-2 border-dashed border-[var(--border)] rounded-xl">
            Belum ada item. Tambah item tagihan di atas.
          </div>
        )}

        <div className="flex gap-2 justify-end">
          <Button type="button" variant="outline" onClick={() => router.back()}>Batal</Button>
          <Button onClick={handleHeaderSubmit(onSubmit)} disabled={items.length === 0}>
            <Receipt className="h-4 w-4" />
            Buat Invoice
          </Button>
        </div>
      </div>
    </div>
  )
}

