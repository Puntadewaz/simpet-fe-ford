'use client'

import React from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, Stethoscope, Activity, FileText } from "lucide-react"
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Textarea, FormField, Select } from "@/components/ui"
import { PageHeader } from "@/components/shared"
import { MOCK_PETS } from "@/lib/mock-data"
import { toast } from "sonner"
import type { EMR } from "@/types"

const isNum = (v?: string) => !v || !isNaN(Number(v))

const schema = z.object({
  pet_id: z.string().min(1, "Pilih hewan pasien"),
  chief_complaint: z.string().min(3, "Keluhan utama wajib diisi"),
  subjective: z.string().optional(),
  objective: z.string().optional(),
  assessment: z.string().optional(),
  follow_up: z.string().optional(),
  temperature: z.string().optional().refine(isNum, "Angka tidak valid"),
  heart_rate: z.string().optional().refine(isNum, "Angka tidak valid"),
  respiratory_rate: z.string().optional().refine(isNum, "Angka tidak valid"),
  weight_kg: z.string().optional().refine(isNum, "Angka tidak valid"),
})

type FormValues = z.infer<typeof schema>

export default function NewEMRPage() {
  const router = useRouter()
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      pet_id: "", chief_complaint: "", subjective: "", objective: "",
      assessment: "", follow_up: "",
      temperature: "", heart_rate: "", respiratory_rate: "", weight_kg: "",
    },
  })

  const mutation = useMutation({
    mutationFn: async (data: FormValues): Promise<EMR> => {
      await new Promise((r) => setTimeout(r, 400))
      const id = `emr-${Date.now()}`
      return {
        id,
        pet_id: data.pet_id,
        pet: MOCK_PETS.find((p) => p.id === data.pet_id),
        doctor_id: "doc-1",
        doctor: { id: "doc-1", name: "drh. Andi Wijaya", email: "andi@simpet.id", role: "veterinarian" },
        visit_date: new Date().toISOString(),
        chief_complaint: data.chief_complaint,
        subjective: data.subjective || undefined,
        objective: data.objective || undefined,
        assessment: data.assessment || undefined,
        follow_up: data.follow_up || undefined,
        vital_signs: {
          temperature: data.temperature ? parseFloat(data.temperature) : undefined,
          heart_rate: data.heart_rate ? parseInt(data.heart_rate) : undefined,
          respiratory_rate: data.respiratory_rate ? parseInt(data.respiratory_rate) : undefined,
          weight_kg: data.weight_kg ? parseFloat(data.weight_kg) : undefined,
        },
        status: "draft",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["emr"] })
      toast.success("EMR draft berhasil dibuat")
      router.push(`/emr/${data.id}`)
    },
    onError: () => toast.error("Gagal membuat EMR"),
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

      <PageHeader title="EMR Baru" description="Buat rekam medis untuk kunjungan ini" />

      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} noValidate>
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-[var(--primary)]" />
              Informasi Kunjungan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField label="Hewan Pasien" required error={errors.pet_id?.message}>
              <Select {...register("pet_id")} autoFocus>
                <option value="">— Pilih hewan —</option>
                {MOCK_PETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.species} ({p.breed ?? "-"})
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField label="Keluhan Utama" required error={errors.chief_complaint?.message}>
              <Textarea
                {...register("chief_complaint")}
                placeholder="Keluhan utama yang disampaikan pemilik..."
                className="min-h-[80px]"
              />
            </FormField>
          </CardContent>
        </Card>

        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Activity className="h-4 w-4 text-[var(--primary)]" />
              Tanda Vital
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <FormField label="Suhu (°C)" error={errors.temperature?.message}>
                <Input type="number" step="0.1" {...register("temperature")} placeholder="38.5" />
              </FormField>
              <FormField label="Heart Rate (bpm)" error={errors.heart_rate?.message}>
                <Input type="number" {...register("heart_rate")} placeholder="120" />
              </FormField>
              <FormField label="Resp. Rate (brpm)" error={errors.respiratory_rate?.message}>
                <Input type="number" {...register("respiratory_rate")} placeholder="24" />
              </FormField>
              <FormField label="Berat (kg)" error={errors.weight_kg?.message}>
                <Input type="number" step="0.1" {...register("weight_kg")} placeholder="4.2" />
              </FormField>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <FileText className="h-4 w-4 text-[var(--primary)]" />
              SOAP Notes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField label="Subjektif" error={errors.subjective?.message}>
              <Textarea {...register("subjective")} placeholder="Anamnesis dari pemilik hewan..." className="min-h-[80px]" />
            </FormField>
            <FormField label="Objektif" error={errors.objective?.message}>
              <Textarea {...register("objective")} placeholder="Hasil pemeriksaan fisik..." className="min-h-[80px]" />
            </FormField>
            <FormField label="Assessment / Diagnosa" error={errors.assessment?.message}>
              <Textarea {...register("assessment")} placeholder="Diagnosa sementara dan diferensial..." className="min-h-[80px]" />
            </FormField>
            <FormField label="Follow-up / Plan" error={errors.follow_up?.message}>
              <Textarea {...register("follow_up")} placeholder="Rencana tindak lanjut dan rekomendasi..." className="min-h-[80px]" />
            </FormField>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.back()}>Batal</Button>
          <Button type="submit" disabled={mutation.isPending || isSubmitting}>
            {mutation.isPending ? "Membuat Draft..." : "Buat EMR Draft"}
          </Button>
        </div>
      </form>
    </div>
  )
}
