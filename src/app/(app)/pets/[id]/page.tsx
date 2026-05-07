'use client'

import React, { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import {
  PawPrint, Weight, Calendar, Shield, AlertTriangle, FileText,
  Syringe, Scissors, Hotel, Receipt, ArrowLeft, Edit, Plus,
} from "lucide-react"
import { petService } from "@/services/pet.service"
import { ErrorState, EmptyState } from "@/components/shared"
import { Button, Tabs, TabsList, TabsTrigger, TabsContent, Card, CardContent, CardHeader, CardTitle, Badge, Avatar, Skeleton, Dialog, Input, Textarea, Select, FormField } from "@/components/ui"
import { VaccineBadge } from "@/components/VaccineBadge"
import { Timeline } from "@/components/Timeline"
import { calculateAge, formatDate, formatWeight } from "@/lib/utils"
import { MOCK_PETS, MOCK_WEIGHT_MOCHI } from "@/lib/mock-data"
import type { Pet, Vaccination } from "@/types"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

// Mock
const MOCK_PET = { ...MOCK_PETS[0], weight_history: MOCK_WEIGHT_MOCHI }

const MOCK_TIMELINE = [
  { id: "1", title: "Kunjungan Rutin", description: "Pemeriksaan umum, vital normal", date: "2026-04-28T09:00:00Z", variant: "success" as const },
  { id: "2", title: "Grooming", description: "Full grooming + parfum", date: "2026-04-10T14:00:00Z", variant: "default" as const },
  { id: "3", title: "Vaksinasi FVRCP", description: "Dosis booster, reaksi normal", date: "2026-03-01T10:00:00Z", variant: "default" as const },
  { id: "4", title: "Sakit â€“ GI Tract", description: "Muntah, diare 2 hari, diberi antibiotic", date: "2026-02-14T11:30:00Z", variant: "warning" as const },
]

// â”€â”€â”€ Edit Pet Schema â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const petEditSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi"),
  species: z.string().min(1, "Spesies wajib diisi"),
  breed: z.string().min(1, "Ras wajib diisi"),
  gender: z.enum(["male", "female"], { error: "Jenis kelamin wajib dipilih" }),
  sterilization_status: z.enum(["intact", "neutered", "spayed"]),
  date_of_birth: z.string().optional(),
  color: z.string().optional(),
  weight_kg: z.number({ error: "Masukkan angka" }).positive("Harus positif").optional(),
  microchip_id: z.string().optional(),
  allergies: z.string().optional(),
  chronic_diseases: z.string().optional(),
  food_preference: z.string().optional(),
})
type PetEditData = z.infer<typeof petEditSchema>

function EditPetModal({ pet, open, onClose }: { pet: Pet; open: boolean; onClose: () => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<PetEditData>({
    resolver: zodResolver(petEditSchema),
    defaultValues: {
      name: pet.name,
      species: pet.species,
      breed: pet.breed,
      gender: pet.gender,
      sterilization_status: pet.sterilization_status,
      date_of_birth: pet.date_of_birth ? pet.date_of_birth.slice(0, 10) : "",
      color: pet.color ?? "",
      weight_kg: pet.weight_kg,
      microchip_id: pet.microchip_id ?? "",
      allergies: pet.allergies ?? "",
      chronic_diseases: pet.chronic_diseases ?? "",
      food_preference: pet.food_preference ?? "",
    },
  })

  const onSubmit = (_data: PetEditData) => {
    toast.success("Data hewan berhasil diperbarui")
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} title="Edit Hewan" className="max-w-xl">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormField label="Nama Hewan" required error={errors.name?.message} className="col-span-2">
            <Input {...register("name")} placeholder="Nama hewan" />
          </FormField>
          <FormField label="Spesies" required error={errors.species?.message}>
            <Input {...register("species")} placeholder="cth: Kucing, Anjing" />
          </FormField>
          <FormField label="Ras / Breed" required error={errors.breed?.message}>
            <Input {...register("breed")} placeholder="cth: Persian, Shiba Inu" />
          </FormField>
          <FormField label="Jenis Kelamin" required error={errors.gender?.message}>
            <Select {...register("gender")}>
              <option value="male">â™‚ Jantan</option>
              <option value="female">â™€ Betina</option>
            </Select>
          </FormField>
          <FormField label="Status Sterilisasi" error={errors.sterilization_status?.message}>
            <Select {...register("sterilization_status")}>
              <option value="intact">Intact (Belum)</option>
              <option value="neutered">Neutered</option>
              <option value="spayed">Spayed</option>
            </Select>
          </FormField>
          <FormField label="Tanggal Lahir" error={errors.date_of_birth?.message}>
            <Input {...register("date_of_birth")} type="date" />
          </FormField>
          <FormField label="Warna" error={errors.color?.message}>
            <Input {...register("color")} placeholder="cth: Orange Tabby" />
          </FormField>
          <FormField label="Berat Badan (kg)" error={errors.weight_kg?.message}>
            <Input {...register("weight_kg", { valueAsNumber: true })} type="number" step="0.1" placeholder="cth: 4.5" />
          </FormField>
          <FormField label="ID Microchip" error={errors.microchip_id?.message}>
            <Input {...register("microchip_id")} placeholder="Nomor chip" className="font-mono" />
          </FormField>
        </div>
        <FormField label="Alergi" error={errors.allergies?.message}>
          <Input {...register("allergies")} placeholder="cth: Seafood, Penisilin" />
        </FormField>
        <FormField label="Penyakit Kronis" error={errors.chronic_diseases?.message}>
          <Input {...register("chronic_diseases")} placeholder="cth: Arthritis, DM" />
        </FormField>
        <FormField label="Preferensi Makanan" error={errors.food_preference?.message}>
          <Textarea {...register("food_preference")} placeholder="cth: Royal Canin Indoor Adult" rows={2} />
        </FormField>
        <div className="flex gap-2 pt-1 justify-end">
          <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
          <Button type="submit" disabled={isSubmitting}>Simpan Perubahan</Button>
        </div>
      </form>
    </Dialog>
  )
}

export default function PetDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [editOpen, setEditOpen] = useState(false)

  const { data: pet, isLoading } = useQuery({
    queryKey: ["pet", id],
    queryFn: () => Promise.resolve(MOCK_PET),
    initialData: MOCK_PET,
    staleTime: Infinity,
  })

  if (isLoading) return (
    <div className="space-y-4">
      <Skeleton className="h-40 w-full rounded-xl" />
      <Skeleton className="h-96 w-full rounded-xl" />
    </div>
  )

  if (!pet) return <ErrorState message="Hewan tidak ditemukan" onRetry={() => router.back()} />

  return (
    <div>
      <button onClick={() => router.back()} className="flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] mb-4">
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </button>

      {/* Header */}
      <Card className="mb-6">
        <CardContent className="pt-5">
          <div className="flex items-start gap-5">
            <Avatar src={pet.avatar} fallback={pet.name[0]} size="xl" className="bg-orange-100 text-orange-700 text-2xl font-bold" />
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold">{pet.name}</h1>
                <span className={`text-sm px-2 py-0.5 rounded-full font-semibold ${pet.gender === "male" ? "bg-blue-100 text-blue-700" : "bg-pink-100 text-pink-700"}`}>
                  {pet.gender === "male" ? "â™‚ Jantan" : "â™€ Betina"}
                </span>
                {pet.sterilization_status !== "intact" && (
                  <Badge variant="info">{pet.sterilization_status === "neutered" ? "Neutered" : "Spayed"}</Badge>
                )}
              </div>
              <div className="text-[var(--muted-foreground)] mt-1">{pet.species} Â· {pet.breed}</div>
              <div className="flex flex-wrap gap-4 mt-3 text-sm">
                {pet.date_of_birth && (
                  <div className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{calculateAge(pet.date_of_birth)} ({formatDate(pet.date_of_birth)})</span>
                  </div>
                )}
                {pet.weight_kg && (
                  <div className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                    <Weight className="h-3.5 w-3.5" />
                    <span>{pet.weight_kg} kg</span>
                  </div>
                )}
                {pet.color && (
                  <div className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                    <span className="h-3 w-3 rounded-full bg-orange-200 border border-orange-300" />
                    <span>{pet.color}</span>
                  </div>
                )}
                {pet.microchip_id && (
                  <div className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                    <Shield className="h-3.5 w-3.5" />
                    <span className="font-mono text-xs">{pet.microchip_id}</span>
                  </div>
                )}
              </div>
              {(pet.allergies || pet.chronic_diseases) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {pet.allergies && (
                    <div className="flex items-center gap-1 bg-red-50 text-red-700 text-xs rounded-full px-2.5 py-1 font-medium border border-red-200">
                      <AlertTriangle className="h-3 w-3" />
                      Alergi: {pet.allergies}
                    </div>
                  )}
                  {pet.chronic_diseases && (
                    <div className="flex items-center gap-1 bg-amber-50 text-amber-700 text-xs rounded-full px-2.5 py-1 font-medium border border-amber-200">
                      <AlertTriangle className="h-3 w-3" />
                      Penyakit: {pet.chronic_diseases}
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="flex gap-2 shrink-0">
              <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}><Edit className="h-4 w-4" /></Button>
              <Button size="sm" onClick={() => router.push(`/appointments/new?pet_id=${pet.id}`)}>
                <Plus className="h-4 w-4" />
                Appointment
              </Button>
            </div>
          </div>
          {pet.owner && (
            <div className="mt-3 pt-3 border-t border-[var(--border)] flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
              Pemilik:&nbsp;
              <a href={`/owners/${pet.owner_id}`} className="text-[var(--primary)] font-medium hover:underline">{pet.owner.name}</a>
              &nbsp;Â·&nbsp;{pet.owner.phone}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="overview">
        <TabsList className="mb-4 flex-wrap">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="medical">
            <FileText className="h-3.5 w-3.5 mr-1" />
            Rekam Medis
          </TabsTrigger>
          <TabsTrigger value="vaccine">
            <Syringe className="h-3.5 w-3.5 mr-1" />
            Vaksin
          </TabsTrigger>
          <TabsTrigger value="grooming">
            <Scissors className="h-3.5 w-3.5 mr-1" />
            Grooming
          </TabsTrigger>
          <TabsTrigger value="boarding">
            <Hotel className="h-3.5 w-3.5 mr-1" />
            Boarding
          </TabsTrigger>
          <TabsTrigger value="billing">
            <Receipt className="h-3.5 w-3.5 mr-1" />
            Billing
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Weight Chart */}
            {pet.weight_history && pet.weight_history.length > 0 && (
              <Card>
                <CardHeader><CardTitle className="text-sm">Tren Berat Badan</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={160}>
                    <LineChart data={pet.weight_history}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="recorded_at" tickFormatter={(v) => formatDate(v, "dd/MM")} tick={{ fontSize: 10 }} />
                      <YAxis domain={["dataMin - 0.5", "dataMax + 0.5"]} tick={{ fontSize: 10 }} />
                      <Tooltip labelFormatter={(v) => formatDate(v)} formatter={(v) => [`${v} kg`, "Berat"]} />
                      <Line type="monotone" dataKey="weight_kg" stroke="#2563eb" strokeWidth={2} dot={{ fill: "#2563eb", r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            {/* Vaccines */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="text-sm">Status Vaksinasi</CardTitle>
                  <Button variant="ghost" size="sm"><Plus className="h-4 w-4" /></Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {pet.vaccinations?.map((v) => <VaccineBadge key={v.id} vaccination={v} />)}
                  {!pet.vaccinations?.length && <span className="text-sm text-[var(--muted-foreground)]">Belum ada data vaksin</span>}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Timeline */}
          <Card className="mt-6">
            <CardHeader><CardTitle className="text-sm">Riwayat Kunjungan</CardTitle></CardHeader>
            <CardContent>
              <Timeline items={MOCK_TIMELINE} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="medical">
          <EmptyState icon={FileText} title="Rekam medis" description="Semua rekam medis hewan ini akan tampil di sini"
            action={<Button size="sm" onClick={() => router.push(`/emr/new?pet_id=${pet.id}`)}>Buat EMR Baru</Button>}
          />
        </TabsContent>

        <TabsContent value="vaccine">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Riwayat Vaksinasi</h3>
            <Button size="sm"><Plus className="h-4 w-4" />Tambah Vaksin</Button>
          </div>
          <div className="flex flex-wrap gap-3">
            {pet.vaccinations?.map((v) => <VaccineBadge key={v.id} vaccination={v} />) ?? (
              <EmptyState icon={Syringe} title="Belum ada data vaksin" />
            )}
          </div>
        </TabsContent>

        <TabsContent value="grooming">
          <EmptyState icon={Scissors} title="Riwayat grooming" description="Riwayat grooming hewan ini akan tampil di sini" />
        </TabsContent>

        <TabsContent value="boarding">
          <EmptyState icon={Hotel} title="Riwayat boarding" description="Riwayat boarding hewan ini akan tampil di sini" />
        </TabsContent>

        <TabsContent value="billing">
          <EmptyState icon={Receipt} title="Riwayat billing" description="Riwayat tagihan hewan ini akan tampil di sini" />
        </TabsContent>
      </Tabs>

      <EditPetModal pet={pet} open={editOpen} onClose={() => setEditOpen(false)} />
    </div>
  )
}

