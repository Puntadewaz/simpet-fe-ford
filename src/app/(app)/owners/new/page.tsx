'use client'

import React from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, User2, Users, FileText } from "lucide-react"
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Textarea, FormField } from "@/components/ui"
import { PageHeader } from "@/components/shared"
import { toast } from "sonner"
import type { Owner } from "@/types"

const schema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  phone: z
    .string()
    .min(1, "Nomor telepon wajib diisi")
    .regex(/^(\+62|62|08)\d{7,12}$/, "Format: 08xxx atau +62xxx"),
  email: z
    .string()
    .optional()
    .refine((v) => !v || /\S+@\S+\.\S+/.test(v), "Format email tidak valid"),
  address: z.string().optional(),
  emergency_contact: z.string().optional(),
  emergency_phone: z
    .string()
    .optional()
    .refine((v) => !v || /^(\+62|62|08)\d{7,12}$/.test(v), "Format nomor tidak valid"),
  notes: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

export default function NewOwnerPage() {
  const router = useRouter()
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "", phone: "", email: "", address: "",
      emergency_contact: "", emergency_phone: "", notes: "",
    },
  })

  const mutation = useMutation({
    mutationFn: async (data: FormValues): Promise<Owner> => {
      await new Promise((r) => setTimeout(r, 400))
      return {
        id: `owner-${Date.now()}`,
        name: data.name,
        phone: data.phone,
        email: data.email || undefined,
        address: data.address || undefined,
        emergency_contact: data.emergency_contact || undefined,
        emergency_phone: data.emergency_phone || undefined,
        notes: data.notes || undefined,
        is_blacklisted: false,
        loyalty_points: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["owners"] })
      toast.success("Pemilik berhasil didaftarkan")
      router.push(`/owners/${data.id}`)
    },
    onError: () => toast.error("Gagal mendaftarkan pemilik"),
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

      <PageHeader title="Tambah Pemilik" description="Daftarkan pemilik hewan baru ke sistem" />

      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} noValidate>
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <User2 className="h-4 w-4 text-[var(--primary)]" />
              Identitas Pemilik
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Nama Lengkap" required error={errors.name?.message}>
                <Input {...register("name")} placeholder="Nama lengkap pemilik" autoFocus />
              </FormField>
              <FormField label="No. Telepon" required error={errors.phone?.message}>
                <Input {...register("phone")} placeholder="08xxxxxxxxxx" inputMode="tel" />
              </FormField>
            </div>
            <FormField label="Email" error={errors.email?.message}>
              <Input {...register("email")} type="email" placeholder="email@contoh.com" />
            </FormField>
            <FormField label="Alamat" error={errors.address?.message}>
              <Textarea
                {...register("address")}
                placeholder="Alamat lengkap tempat tinggal"
                className="min-h-[80px]"
              />
            </FormField>
          </CardContent>
        </Card>

        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Users className="h-4 w-4 text-[var(--primary)]" />
              Kontak Darurat
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Nama Kontak" error={errors.emergency_contact?.message}>
                <Input {...register("emergency_contact")} placeholder="Nama kontak darurat" />
              </FormField>
              <FormField label="No. Telepon Darurat" error={errors.emergency_phone?.message}>
                <Input {...register("emergency_phone")} placeholder="08xxxxxxxxxx" inputMode="tel" />
              </FormField>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <FileText className="h-4 w-4 text-[var(--primary)]" />
              Catatan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <FormField label="Catatan Tambahan" error={errors.notes?.message}>
              <Textarea
                {...register("notes")}
                placeholder="Catatan khusus tentang pemilik (opsional)"
                className="min-h-[80px]"
              />
            </FormField>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.back()}>Batal</Button>
          <Button type="submit" disabled={mutation.isPending || isSubmitting}>
            {mutation.isPending ? "Menyimpan..." : "Simpan Pemilik"}
          </Button>
        </div>
      </form>
    </div>
  )
}

