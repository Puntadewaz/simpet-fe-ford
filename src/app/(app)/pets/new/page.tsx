'use client'

import React from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, PawPrint, Stethoscope } from "lucide-react"
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Textarea, FormField, Select } from "@/components/ui"
import { PageHeader } from "@/components/shared"
import { SPECIES_LIST } from "@/lib/constants"
import { toast } from "sonner"
import type { Pet } from "@/types"

const schema = z.object({
  owner_id: z.string().min(1, "ID pemilik wajib diisi"),
  name: z.string().min(1, "Nama hewan wajib diisi"),
  species: z.string().min(1, "Spesies wajib dipilih"),
  breed: z.string().optional(),
  gender: z.enum(["male", "female"], { message: "Pilih jenis kelamin" }),
  date_of_birth: z.string().optional(),
  color: z.string().optional(),
  weight_kg: z
    .string()
    .optional()
    .refine((v) => !v || !isNaN(parseFloat(v)), "Berat harus berupa angka"),
  microchip_id: z.string().optional(),
  sterilization_status: z.enum(["intact", "neutered", "spayed"]),
  allergies: z.string().optional(),
  chronic_diseases: z.string().optional(),
  food_preference: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

export default function NewPetPage() {
  const router = useRouter()
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      owner_id: "", name: "", species: "Kucing", breed: "",
      gender: "male", date_of_birth: "", color: "", weight_kg: "",
      microchip_id: "", sterilization_status: "intact",
      allergies: "", chronic_diseases: "", food_preference: "",
    },
  })

  const mutation = useMutation({
    mutationFn: async (data: FormValues): Promise<Pet> => {
      await new Promise((r) => setTimeout(r, 400))
      return {
        id: `pet-${Date.now()}`,
        owner_id: data.owner_id,
        name: data.name,
        species: data.species ?? "Kucing",
        breed: data.breed || "",
        gender: data.gender,
        date_of_birth: data.date_of_birth || undefined,
        color: data.color || undefined,
        weight_kg: data.weight_kg ? parseFloat(data.weight_kg) : undefined,
        microchip_id: data.microchip_id || undefined,
        sterilization_status: data.sterilization_status,
        allergies: data.allergies || undefined,
        chronic_diseases: data.chronic_diseases || undefined,
        food_preference: data.food_preference || undefined,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["pets"] })
      toast.success("Hewan berhasil didaftarkan")
      router.push(`/pets/${data.id}`)
    },
    onError: () => toast.error("Gagal mendaftarkan hewan"),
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

      <PageHeader title="Daftarkan Hewan" description="Tambah pasien hewan baru ke sistem" />

      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} noValidate>
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <PawPrint className="h-4 w-4 text-[var(--primary)]" />
              Data Hewan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField label="ID Pemilik" required error={errors.owner_id?.message}>
              <Input {...register("owner_id")} placeholder="Masukkan ID pemilik" autoFocus />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Nama Hewan" required error={errors.name?.message}>
                <Input {...register("name")} placeholder="Nama panggilan" />
              </FormField>
              <FormField label="Spesies" required error={errors.species?.message}>
                <Select {...register("species")}>
                  {SPECIES_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
                </Select>
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Ras / Breed" error={errors.breed?.message}>
                <Input {...register("breed")} placeholder="Misal: Persia, Golden Retriever" />
              </FormField>
              <FormField label="Jenis Kelamin" error={errors.gender?.message}>
                <Select {...register("gender")}>
                  <option value="male">Jantan</option>
                  <option value="female">Betina</option>
                </Select>
              </FormField>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <FormField label="Tanggal Lahir" error={errors.date_of_birth?.message}>
                <Input type="date" {...register("date_of_birth")} />
              </FormField>
              <FormField label="Berat (kg)" error={errors.weight_kg?.message}>
                <Input type="number" step="0.1" {...register("weight_kg")} placeholder="0.0" />
              </FormField>
              <FormField label="Status Sterilisasi" error={errors.sterilization_status?.message}>
                <Select {...register("sterilization_status")}>
                  <option value="intact">Intact</option>
                  <option value="neutered">Neutered (Jantan)</option>
                  <option value="spayed">Spayed (Betina)</option>
                </Select>
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Warna" error={errors.color?.message}>
                <Input {...register("color")} placeholder="Warna bulu / kulit" />
              </FormField>
              <FormField label="Microchip ID" error={errors.microchip_id?.message}>
                <Input {...register("microchip_id")} placeholder="15-digit chip ID (opsional)" />
              </FormField>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-[var(--primary)]" />
              Catatan Medis Awal
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField label="Alergi" error={errors.allergies?.message}>
              <Input {...register("allergies")} placeholder="Misal: Salmon, Amoxicillin" />
            </FormField>
            <FormField label="Penyakit Kronis" error={errors.chronic_diseases?.message}>
              <Input {...register("chronic_diseases")} placeholder="Penyakit bawaan / kondisi kronis" />
            </FormField>
            <FormField label="Preferensi Makanan" error={errors.food_preference?.message}>
              <Input {...register("food_preference")} placeholder="Jenis makanan yang disukai" />
            </FormField>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.back()}>Batal</Button>
          <Button type="submit" disabled={mutation.isPending || isSubmitting}>
            {mutation.isPending ? "Mendaftarkan..." : "Daftarkan Hewan"}
          </Button>
        </div>
      </form>
    </div>
  )
}

