'use client'

import React from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { ArrowLeft, Package } from "lucide-react"
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Textarea, Select, FormField } from "@/components/ui"

const schema = z.object({
  name: z.string().min(1, "Nama item wajib diisi"),
  category: z.enum(["food", "accessories", "medical_supplies", "grooming_supplies"], {
    error: "Pilih kategori",
  }),
  sku: z.string().optional(),
  unit: z.string().min(1, "Satuan wajib diisi"),
  stock: z.number({ error: "Masukkan angka" }).int().nonnegative(),
  min_stock: z.number({ error: "Masukkan angka" }).int().nonnegative(),
  price: z.number({ error: "Masukkan angka" }).nonnegative(),
  warehouse: z.string().optional(),
  notes: z.string().optional(),
})
type FormData = z.infer<typeof schema>

const CATEGORY_LABELS: Record<string, string> = {
  food: "Pakan",
  accessories: "Aksesoris",
  medical_supplies: "Perlengkapan Medis",
  grooming_supplies: "Perlengkapan Grooming",
}

export default function NewInventoryItemPage() {
  const router = useRouter()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { stock: 0, min_stock: 5, price: 0 },
  })

  const onSubmit = async (_data: FormData) => {
    await new Promise((r) => setTimeout(r, 400))
    toast.success("Item inventori berhasil ditambahkan")
    router.push("/inventory")
  }

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] mb-5"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </button>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-[var(--primary)]" />
            Tambah Item Inventori
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Nama Item" required error={errors.name?.message} className="col-span-2">
                <Input {...register("name")} placeholder="cth: Royal Canin Adult 2kg" />
              </FormField>
              <FormField label="Kategori" required error={errors.category?.message}>
                <Select {...register("category")}>
                  <option value="">-- Pilih Kategori --</option>
                  {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>{label}</option>
                  ))}
                </Select>
              </FormField>
              <FormField label="SKU / Kode" error={errors.sku?.message}>
                <Input {...register("sku")} placeholder="cth: RC-ADL-2KG" />
              </FormField>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <FormField label="Satuan" required error={errors.unit?.message}>
                <Select {...register("unit")}>
                  <option value="">-- Satuan --</option>
                  <option value="pcs">Pcs</option>
                  <option value="pack">Pack</option>
                  <option value="kg">Kg</option>
                  <option value="liter">Liter</option>
                  <option value="botol">Botol</option>
                  <option value="karung">Karung</option>
                  <option value="box">Box</option>
                </Select>
              </FormField>
              <FormField label="Stok Awal" required error={errors.stock?.message}>
                <Input {...register("stock", { valueAsNumber: true })} type="number" min="0" />
              </FormField>
              <FormField label="Stok Minimum" required error={errors.min_stock?.message}>
                <Input {...register("min_stock", { valueAsNumber: true })} type="number" min="0" />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Harga Beli (Rp)" error={errors.price?.message}>
                <Input {...register("price", { valueAsNumber: true })} type="number" min="0" placeholder="0" />
              </FormField>
              <FormField label="Lokasi Gudang" error={errors.warehouse?.message}>
                <Input {...register("warehouse")} placeholder="cth: Gudang A, Rak 3" />
              </FormField>
            </div>

            <FormField label="Catatan" error={errors.notes?.message}>
              <Textarea {...register("notes")} rows={2} placeholder="Deskripsi, instruksi penyimpanan..." />
            </FormField>

            <div className="flex gap-2 pt-2 justify-end border-t border-[var(--border)]">
              <Button type="button" variant="outline" onClick={() => router.back()}>Batal</Button>
              <Button type="submit" disabled={isSubmitting}>
                <Package className="h-4 w-4" />
                {isSubmitting ? "Menyimpan..." : "Simpan Item"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

