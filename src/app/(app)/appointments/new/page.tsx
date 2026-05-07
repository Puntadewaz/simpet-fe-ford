'use client'

import React from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, Calendar, PawPrint } from "lucide-react"
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Textarea, FormField, Select } from "@/components/ui"
import { PageHeader } from "@/components/shared"
import { MOCK_PETS, MOCK_OWNERS } from "@/lib/mock-data"
import { toast } from "sonner"
import type { Appointment } from "@/types"

const APPOINTMENT_TYPES = [
  { value: "veterinary", label: "Pemeriksaan Veteriner" },
  { value: "grooming", label: "Grooming" },
  { value: "boarding", label: "Boarding / Penitipan" },
] as const

const DURATIONS = [15, 20, 30, 45, 60, 90, 120]

const schema = z.object({
  pet_id: z.string().min(1, "Pilih hewan pasien"),
  type: z.enum(["veterinary", "grooming", "boarding"]),
  scheduled_at: z.string().min(1, "Jadwal wajib diisi"),
  duration_min: z.number().min(15, "Minimal 15 menit"),
  chief_complaint: z.string().optional(),
  notes: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

export default function NewAppointmentPage() {
  const router = useRouter()
  const queryClient = useQueryClient()

  const defaultTime = () => {
    const d = new Date()
    d.setHours(d.getHours() + 1, d.getMinutes() < 30 ? 30 : 0, 0, 0)
    return d.toISOString().slice(0, 16)
  }

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      pet_id: "", type: "veterinary",
      duration_min: 30,
      chief_complaint: "", notes: "",
    },
  })

  const selectedType = watch("type")

  const mutation = useMutation({
    mutationFn: async (data: FormValues): Promise<Appointment> => {
      await new Promise((r) => setTimeout(r, 400))
      const pet = MOCK_PETS.find((p) => p.id === data.pet_id) ?? MOCK_PETS[0]
      return {
        id: `apt-${Date.now()}`,
        pet_id: data.pet_id,
        pet,
        owner_id: pet.owner_id,
        type: data.type,
        status: "pending",
        scheduled_at: new Date(data.scheduled_at).toISOString(),
        duration_min: data.duration_min,
        chief_complaint: data.chief_complaint || undefined,
        notes: data.notes || undefined,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] })
      toast.success("Appointment berhasil dibuat")
      router.push("/appointments")
    },
    onError: () => toast.error("Gagal membuat appointment"),
  })

  return (
    <div className="max-w-2xl mx-auto">
      <button
        type="button"
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] mb-4"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </button>

      <PageHeader title="Buat Appointment" description="Jadwalkan kunjungan pasien baru" />

      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} noValidate>
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <PawPrint className="h-4 w-4 text-[var(--primary)]" />
              Pasien
            </CardTitle>
          </CardHeader>
          <CardContent>
            <FormField label="Hewan Pasien" required error={errors.pet_id?.message}>
              <Select {...register("pet_id")} autoFocus>
                <option value="">â€” Pilih hewan â€”</option>
                {MOCK_PETS.map((p) => {
                  const owner = MOCK_OWNERS.find((o) => o.id === p.owner_id)
                  return (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.species}) â€” {owner?.name ?? p.owner_id}
                    </option>
                  )
                })}
              </Select>
            </FormField>
          </CardContent>
        </Card>

        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[var(--primary)]" />
              Jadwal Kunjungan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Jenis Kunjungan" required error={errors.type?.message}>
                <Select {...register("type")}>
                  {APPOINTMENT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Durasi" error={errors.duration_min?.message}>
                <Select {...register("duration_min", { valueAsNumber: true })}>
                  {DURATIONS.map((d) => (
                    <option key={d} value={d}>{d} menit</option>
                  ))}
                </Select>
              </FormField>
            </div>

            <FormField label="Tanggal & Waktu" required error={errors.scheduled_at?.message}>
              <Input type="datetime-local" {...register("scheduled_at")} />
            </FormField>

            {selectedType === "veterinary" && (
              <FormField label="Keluhan Utama" error={errors.chief_complaint?.message}>
                <Input
                  {...register("chief_complaint")}
                  placeholder="Keluhan / alasan kunjungan"
                />
              </FormField>
            )}

            <FormField label="Catatan Tambahan" error={errors.notes?.message}>
              <Textarea
                {...register("notes")}
                placeholder="Catatan untuk dokter / staf"
                className="min-h-[80px]"
              />
            </FormField>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.back()}>Batal</Button>
          <Button type="submit" disabled={mutation.isPending || isSubmitting}>
            {mutation.isPending ? "Menyimpan..." : "Buat Appointment"}
          </Button>
        </div>
      </form>
    </div>
  )
}

