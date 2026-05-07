'use client'

import React from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { ArrowLeft, Syringe } from "lucide-react"
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Textarea, Select, FormField } from "@/components/ui"
import { MOCK_PETS } from "@/lib/mock-data"

const schema = z.object({
  pet_id: z.string().min(1, "Pilih hewan"),
  vaccine_name: z.string().min(1, "Nama vaksin wajib diisi"),
  vaccine_type: z.enum(["vaccine", "deworming", "flea_tick"]),
  dose: z.string().optional(),
  administered_by: z.string().optional(),
  administered_at: z.string().min(1, "Tanggal pemberian wajib diisi"),
  next_due_at: z.string().optional(),
  batch_number: z.string().optional(),
  notes: z.string().optional(),
})
type FormData = z.infer<typeof schema>

const VACCINE_TYPE_OPTIONS = [
  { value: "vaccine", label: "Vaksin" },
  { value: "deworming", label: "Deworming" },
  { value: "flea_tick", label: "Flea / Tick Treatment" },
]

const COMMON_VACCINES = [
  "DHPP", "FVRCP", "Rabies", "Bordetella", "Leptospirosis",
  "Canine Influenza", "Lyme", "FeLV", "FIV",
]

export default function VaccinationSchedulePage() {
  const router = useRouter()
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      vaccine_type: "vaccine",
      administered_at: new Date().toISOString().slice(0, 10),
    },
  })

  const onSubmit = async (_data: FormData) => {
    await new Promise((r) => setTimeout(r, 400))
    toast.success("Jadwal vaksinasi berhasil ditambahkan")
    router.push("/vaccination")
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
            <Syringe className="h-5 w-5 text-[var(--primary)]" />
            Tambah Jadwal Vaksinasi
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormField label="Hewan" required error={errors.pet_id?.message}>
              <Select {...register("pet_id")}>
                <option value="">-- Pilih Hewan --</option>
                {MOCK_PETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.species} Â· {p.breed})
                  </option>
                ))}
              </Select>
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Jenis Treatment" required error={errors.vaccine_type?.message}>
                <Select {...register("vaccine_type")}>
                  {VACCINE_TYPE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Nama Vaksin / Obat" required error={errors.vaccine_name?.message}>
                <Input {...register("vaccine_name")} list="vaccine-list" placeholder="cth: DHPP, FVRCP" />
                <datalist id="vaccine-list">
                  {COMMON_VACCINES.map((v) => <option key={v} value={v} />)}
                </datalist>
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Dosis" error={errors.dose?.message}>
                <Input {...register("dose")} placeholder="cth: 1 ml" />
              </FormField>
              <FormField label="No. Batch" error={errors.batch_number?.message}>
                <Input {...register("batch_number")} placeholder="Nomor batch vaksin" />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Tanggal Pemberian" required error={errors.administered_at?.message}>
                <Input {...register("administered_at")} type="date" />
              </FormField>
              <FormField label="Jatuh Tempo Berikutnya" error={errors.next_due_at?.message}>
                <Input {...register("next_due_at")} type="date" />
              </FormField>
            </div>

            <FormField label="Diberikan Oleh" error={errors.administered_by?.message}>
              <Input {...register("administered_by")} placeholder="Nama dokter / staff" />
            </FormField>

            <FormField label="Catatan" error={errors.notes?.message}>
              <Textarea {...register("notes")} rows={2} placeholder="Reaksi, keterangan tambahan..." />
            </FormField>

            {/* Quick vaccine templates */}
            <div>
              <p className="text-xs text-[var(--muted-foreground)] mb-2">Pilih cepat:</p>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_VACCINES.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setValue("vaccine_name", v)}
                    className="px-2.5 py-1 text-xs rounded-full border border-[var(--border)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors"
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2 justify-end border-t border-[var(--border)]">
              <Button type="button" variant="outline" onClick={() => router.back()}>Batal</Button>
              <Button type="submit" disabled={isSubmitting}>
                <Syringe className="h-4 w-4" />
                {isSubmitting ? "Menyimpan..." : "Simpan Jadwal"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

