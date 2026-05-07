'use client'

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { ArrowLeft, Scissors, Plus, Minus } from "lucide-react"
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Textarea, Select, FormField } from "@/components/ui"
import { MOCK_PETS } from "@/lib/mock-data"

const GROOMING_PACKAGES = [
  { id: "pkg-1", name: "Basic Grooming", price: 150000, desc: "Mandi, keringkan, sisir" },
  { id: "pkg-2", name: "Full Grooming", price: 250000, desc: "Basic + potong kuku, bersihkan telinga" },
  { id: "pkg-3", name: "Premium Grooming", price: 350000, desc: "Full + potong bulu, parfum, bandana" },
  { id: "pkg-4", name: "Spa Treatment", price: 500000, desc: "Premium + masker bulu, aromaterapi" },
]

const ADD_ONS = [
  { id: "a1", name: "Parfum", price: 25000 },
  { id: "a2", name: "Bandana", price: 15000 },
  { id: "a3", name: "Nail Polish", price: 20000 },
  { id: "a4", name: "Teeth Brushing", price: 30000 },
  { id: "a5", name: "Ear Cleaning", price: 25000 },
]

const schema = z.object({
  pet_id: z.string().min(1, "Pilih hewan"),
  package_id: z.string().min(1, "Pilih paket grooming"),
  groomer: z.string().optional(),
  scheduled_at: z.string().min(1, "Tanggal & jam wajib diisi"),
  notes: z.string().optional(),
})
type FormData = z.infer<typeof schema>

export default function NewGroomingPage() {
  const router = useRouter()
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([])

  const { register, watch, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      scheduled_at: new Date().toISOString().slice(0, 16),
    },
  })

  const selectedPkg = GROOMING_PACKAGES.find(p => p.id === watch("package_id"))
  const addOnTotal = ADD_ONS.filter(a => selectedAddOns.includes(a.id)).reduce((s, a) => s + a.price, 0)
  const total = (selectedPkg?.price ?? 0) + addOnTotal

  const toggleAddOn = (id: string) =>
    setSelectedAddOns(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])

  const onSubmit = async (_data: FormData) => {
    await new Promise((r) => setTimeout(r, 400))
    toast.success("Booking grooming berhasil dibuat")
    router.push("/grooming")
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
            <Scissors className="h-5 w-5 text-[var(--primary)]" />
            Booking Grooming Baru
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <FormField label="Hewan" required error={errors.pet_id?.message}>
              <Select {...register("pet_id")}>
                <option value="">-- Pilih Hewan --</option>
                {MOCK_PETS.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.species} Â· {p.breed})</option>
                ))}
              </Select>
            </FormField>

            {/* Packages */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Paket Grooming <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 gap-2">
                {GROOMING_PACKAGES.map((pkg) => {
                  const selected = watch("package_id") === pkg.id
                  return (
                    <label
                      key={pkg.id}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors ${
                        selected ? "border-[var(--primary)] bg-blue-50" : "border-[var(--border)] hover:border-[var(--primary)]/50"
                      }`}
                    >
                      <input type="radio" {...register("package_id")} value={pkg.id} className="sr-only" />
                      <div className="flex-1">
                        <div className="font-medium text-sm">{pkg.name}</div>
                        <div className="text-xs text-[var(--muted-foreground)]">{pkg.desc}</div>
                      </div>
                      <div className="font-bold text-sm">
                        Rp {pkg.price.toLocaleString("id-ID")}
                      </div>
                    </label>
                  )
                })}
              </div>
              {errors.package_id && <p className="text-xs text-red-500 mt-1">{errors.package_id.message}</p>}
            </div>

            {/* Add-ons */}
            <div>
              <label className="text-sm font-medium mb-2 block">Add-on (opsional)</label>
              <div className="flex flex-wrap gap-2">
                {ADD_ONS.map((a) => {
                  const on = selectedAddOns.includes(a.id)
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => toggleAddOn(a.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border-2 transition-colors ${
                        on ? "border-[var(--primary)] bg-blue-50 text-[var(--primary)]" : "border-[var(--border)] hover:border-[var(--primary)]/50"
                      }`}
                    >
                      {on ? <Minus className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                      {a.name} +Rp{a.price.toLocaleString("id-ID")}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Jadwal" required error={errors.scheduled_at?.message}>
                <Input {...register("scheduled_at")} type="datetime-local" />
              </FormField>
              <FormField label="Groomer" error={errors.groomer?.message}>
                <Input {...register("groomer")} placeholder="Nama groomer" />
              </FormField>
            </div>

            <FormField label="Catatan Khusus" error={errors.notes?.message}>
              <Textarea {...register("notes")} rows={2} placeholder="Instruksi khusus, kondisi bulu, alergi..." />
            </FormField>

            {/* Price summary */}
            {selectedPkg && (
              <div className="p-3 bg-[var(--muted)] rounded-xl text-sm space-y-1">
                <div className="flex justify-between text-[var(--muted-foreground)]">
                  <span>{selectedPkg.name}</span>
                  <span>Rp {selectedPkg.price.toLocaleString("id-ID")}</span>
                </div>
                {ADD_ONS.filter(a => selectedAddOns.includes(a.id)).map(a => (
                  <div key={a.id} className="flex justify-between text-[var(--muted-foreground)]">
                    <span>+ {a.name}</span>
                    <span>Rp {a.price.toLocaleString("id-ID")}</span>
                  </div>
                ))}
                <div className="flex justify-between font-bold pt-1 border-t border-[var(--border)]">
                  <span>Total</span>
                  <span>Rp {total.toLocaleString("id-ID")}</span>
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-2 justify-end border-t border-[var(--border)]">
              <Button type="button" variant="outline" onClick={() => router.back()}>Batal</Button>
              <Button type="submit" disabled={isSubmitting}>
                <Scissors className="h-4 w-4" />
                {isSubmitting ? "Menyimpan..." : "Buat Booking"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

