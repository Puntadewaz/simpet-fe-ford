'use client'

import React from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { ArrowLeft, Pill } from "lucide-react"
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Select, FormField } from "@/components/ui"

const schema = z.object({
  name: z.string().min(1, "Nama obat wajib diisi"),
  generic_name: z.string().optional(),
  category: z.string().min(1, "Kategori wajib dipilih"),
  unit: z.string().min(1, "Satuan wajib diisi"),
  stock: z.number({ error: "Masukkan angka" }).int().nonnegative(),
  min_stock: z.number({ error: "Masukkan angka" }).int().nonnegative(),
  price: z.number({ error: "Masukkan angka" }).positive("Harus > 0"),
  expiry_date: z.string().optional(),
  batch_number: z.string().optional(),
})
type FormData = z.infer<typeof schema>

const CATEGORIES = [
  "Antibiotik", "Antiparasit", "Analgesik", "Antiinflamasi",
  "Vitamin & Suplemen", "Vaksin", "Cairan Infus", "Dermatologi",
  "Optalmologi", "Anestetik", "Lainnya",
]

export default function NewDrugPage() {
  const router = useRouter()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { stock: 0, min_stock: 5, price: 0 },
  })

  const onSubmit = async (_data: FormData) => {
    await new Promise((r) => setTimeout(r, 400))
    toast.success("Obat berhasil ditambahkan ke farmasi")
    router.push("/pharmacy")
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
            <Pill className="h-5 w-5 text-[var(--primary)]" />
            Tambah Obat Baru
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Nama Obat" required error={errors.name?.message} className="col-span-2">
                <Input {...register("name")} placeholder="cth: Amoxicillin 250mg" />
              </FormField>
              <FormField label="Nama Generik" error={errors.generic_name?.message}>
                <Input {...register("generic_name")} placeholder="Nama generik" />
              </FormField>
              <FormField label="Kategori" required error={errors.category?.message}>
                <Select {...register("category")}>
                  <option value="">-- Pilih Kategori --</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </Select>
              </FormField>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <FormField label="Satuan" required error={errors.unit?.message}>
                <Select {...register("unit")}>
                  <option value="">-- Satuan --</option>
                  <option value="tablet">Tablet</option>
                  <option value="kapsul">Kapsul</option>
                  <option value="botol">Botol</option>
                  <option value="vial">Vial</option>
                  <option value="ampul">Ampul</option>
                  <option value="sachet">Sachet</option>
                  <option value="tube">Tube</option>
                  <option value="ml">ml</option>
                </Select>
              </FormField>
              <FormField label="Stok Awal" required error={errors.stock?.message}>
                <Input {...register("stock", { valueAsNumber: true })} type="number" min="0" placeholder="0" />
              </FormField>
              <FormField label="Stok Minimum" required error={errors.min_stock?.message}>
                <Input {...register("min_stock", { valueAsNumber: true })} type="number" min="0" placeholder="5" />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Harga / Satuan (Rp)" required error={errors.price?.message}>
                <Input {...register("price", { valueAsNumber: true })} type="number" min="0" placeholder="0" />
              </FormField>
              <FormField label="No. Batch" error={errors.batch_number?.message}>
                <Input {...register("batch_number")} placeholder="Nomor batch" />
              </FormField>
            </div>

            <FormField label="Tanggal Kadaluarsa" error={errors.expiry_date?.message}>
              <Input {...register("expiry_date")} type="date" />
            </FormField>

            <div className="flex gap-2 pt-2 justify-end border-t border-[var(--border)]">
              <Button type="button" variant="outline" onClick={() => router.back()}>Batal</Button>
              <Button type="submit" disabled={isSubmitting}>
                <Pill className="h-4 w-4" />
                {isSubmitting ? "Menyimpan..." : "Simpan Obat"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

