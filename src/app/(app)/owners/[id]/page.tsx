'use client'

import React, { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Phone, Mail, MapPin, Star, Edit, PawPrint, Clock, ArrowLeft, ShieldAlert } from "lucide-react"
import { ownerService } from "@/services/owner.service"
import { EmptyState, ErrorState } from "@/components/shared"
import { Button, Badge, Avatar, Tabs, TabsList, TabsTrigger, TabsContent, Card, CardContent, CardHeader, CardTitle, Skeleton, Dialog, Input, Textarea, FormField } from "@/components/ui"
import { PetCard } from "@/components/PetCard"
import { MEMBERSHIP_TIER_CONFIG } from "@/lib/constants"
import { formatDate, initials, formatCurrency } from "@/lib/utils"
import { MOCK_OWNERS } from "@/lib/mock-data"
import type { Owner } from "@/types"
import Link from "next/link"

// Mock data
const MOCK_OWNER = MOCK_OWNERS[0]

// â”€â”€â”€ Edit Owner Schema â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const ownerEditSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi"),
  phone: z.string().regex(/^08\d{8,11}$/, "Format: 08xxxxxxxxxx"),
  email: z.string().email("Email tidak valid").optional().or(z.literal("")),
  address: z.string().optional(),
  emergency_contact: z.string().optional(),
  emergency_phone: z.string().optional(),
  notes: z.string().optional(),
})
type OwnerEditData = z.infer<typeof ownerEditSchema>

function EditOwnerModal({ owner, open, onClose }: { owner: Owner; open: boolean; onClose: () => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<OwnerEditData>({
    resolver: zodResolver(ownerEditSchema),
    defaultValues: {
      name: owner.name,
      phone: owner.phone,
      email: owner.email ?? "",
      address: owner.address ?? "",
      emergency_contact: owner.emergency_contact ?? "",
      emergency_phone: owner.emergency_phone ?? "",
      notes: owner.notes ?? "",
    },
  })

  const onSubmit = (_data: OwnerEditData) => {
    toast.success("Data pemilik berhasil diperbarui")
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} title="Edit Pemilik">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormField label="Nama Lengkap" required error={errors.name?.message} className="col-span-2">
            <Input {...register("name")} placeholder="Nama lengkap pemilik" />
          </FormField>
          <FormField label="No. Telepon" required error={errors.phone?.message}>
            <Input {...register("phone")} placeholder="08xxxxxxxxxx" />
          </FormField>
          <FormField label="Email" error={errors.email?.message}>
            <Input {...register("email")} type="email" placeholder="email@contoh.com" />
          </FormField>
        </div>
        <FormField label="Alamat" error={errors.address?.message}>
          <Textarea {...register("address")} placeholder="Alamat lengkap" rows={2} />
        </FormField>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormField label="Kontak Darurat" error={errors.emergency_contact?.message}>
            <Input {...register("emergency_contact")} placeholder="Nama kontak" />
          </FormField>
          <FormField label="No. Kontak Darurat" error={errors.emergency_phone?.message}>
            <Input {...register("emergency_phone")} placeholder="08xxxxxxxxxx" />
          </FormField>
        </div>
        <FormField label="Catatan" error={errors.notes?.message}>
          <Textarea {...register("notes")} placeholder="Catatan khusus..." rows={2} />
        </FormField>
        <div className="flex gap-2 pt-1 justify-end">
          <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
          <Button type="submit" disabled={isSubmitting}>Simpan Perubahan</Button>
        </div>
      </form>
    </Dialog>
  )
}

export default function OwnerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [editOpen, setEditOpen] = useState(false)

  const { data: owner, isLoading, error } = useQuery({
    queryKey: ["owner", id],
    queryFn: () => Promise.resolve(MOCK_OWNER),
    initialData: MOCK_OWNER,
    staleTime: Infinity,
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    )
  }

  if (!owner) return <ErrorState message="Pemilik tidak ditemukan" onRetry={() => router.back()} />

  const memTierCfg = owner.membership ? MEMBERSHIP_TIER_CONFIG[owner.membership.tier] : null

  return (
    <div>
      <div className="mb-4">
        <button onClick={() => router.back()} className="flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </button>
      </div>

      {/* Header Card */}
      <Card className="mb-6">
        <CardContent className="pt-5">
          <div className="flex items-start gap-4">
            <Avatar src={undefined} fallback={initials(owner.name)} size="xl" className="bg-blue-100 text-blue-700" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold">{owner.name}</h1>
                {owner.is_blacklisted && (
                  <span className="flex items-center gap-1 text-xs bg-red-100 text-red-700 rounded-full px-2 py-0.5 font-semibold">
                    <ShieldAlert className="h-3 w-3" />
                    Blacklist
                  </span>
                )}
                {memTierCfg && (
                  <span className={`flex items-center gap-1 text-xs rounded-full px-2.5 py-0.5 font-semibold border ${memTierCfg.bg} ${memTierCfg.color} ${memTierCfg.border}`}>
                    <Star className="h-3 w-3" />
                    {memTierCfg.label}
                  </span>
                )}
              </div>
              <div className="mt-2 flex flex-wrap gap-3 text-sm text-[var(--muted-foreground)]">
                <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{owner.phone}</span>
                {owner.email && <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" />{owner.email}</span>}
                {owner.address && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{owner.address}</span>}
              </div>
              {owner.emergency_contact && (
                <div className="mt-1 text-xs text-[var(--muted-foreground)]">
                  Kontak darurat: <strong>{owner.emergency_contact}</strong> ({owner.emergency_phone})
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <div className="text-right">
                <div className="text-xs text-[var(--muted-foreground)]">Loyalty Points</div>
                <div className="text-lg font-bold text-amber-600">{owner.loyalty_points.toLocaleString("id-ID")}</div>
              </div>
              <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                <Edit className="h-4 w-4" />
                Edit
              </Button>
            </div>
          </div>
          {owner.notes && (
            <div className="mt-3 bg-amber-50 rounded-lg p-3 text-sm text-amber-800 border border-amber-200">
              ðŸ“ {owner.notes}
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="pets">
        <TabsList className="mb-4">
          <TabsTrigger value="pets">
            <PawPrint className="h-3.5 w-3.5 mr-1.5" />
            Hewan ({owner.pets?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="membership">
            <Star className="h-3.5 w-3.5 mr-1.5" />
            Membership
          </TabsTrigger>
          <TabsTrigger value="history">
            <Clock className="h-3.5 w-3.5 mr-1.5" />
            Riwayat
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pets">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-semibold text-sm">Hewan Peliharaan</h2>
            <Button size="sm" onClick={() => router.push(`/pets/new?owner_id=${owner.id}`)}>
              <PawPrint className="h-4 w-4" />
              Tambah Hewan
            </Button>
          </div>
          {!owner.pets?.length ? (
            <EmptyState icon={PawPrint} title="Belum ada hewan" description="Tambahkan hewan peliharaan pemilik ini" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {owner.pets.map((pet) => (
                <PetCard key={pet.id} pet={pet} href={`/pets/${pet.id}`} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="membership">
          {!owner.membership ? (
            <EmptyState icon={Star} title="Belum ada membership" description="Daftarkan pemilik ke program membership" />
          ) : (
            <div className="space-y-4">
              <Card>
                <CardContent className="pt-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`text-2xl`}>
                      {owner.membership.tier === "platinum" ? "ðŸ’Ž" :
                       owner.membership.tier === "gold" ? "ðŸ¥‡" :
                       owner.membership.tier === "silver" ? "ðŸ¥ˆ" : "ðŸ¥‰"}
                    </div>
                    <div>
                      <div className="font-bold">{memTierCfg?.label} Member</div>
                      <div className="text-sm text-[var(--muted-foreground)]">Aktif sejak {formatDate(owner.membership.start_date)}</div>
                    </div>
                    <div className="ml-auto text-right">
                      <div className="text-xs text-[var(--muted-foreground)]">Total Points</div>
                      <div className="text-xl font-bold text-amber-600">{owner.membership.points.toLocaleString("id-ID")}</div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="text-sm font-semibold">Paket Aktif</div>
                    {owner.membership.packages?.map((pkg) => (
                      <div key={pkg.id} className="flex items-center gap-3 p-3 bg-[var(--muted)] rounded-lg">
                        <div className="flex-1">
                          <div className="font-medium text-sm">{pkg.name}</div>
                          {pkg.expiry_date && <div className="text-xs text-[var(--muted-foreground)]">Berlaku s/d {formatDate(pkg.expiry_date)}</div>}
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-semibold">{pkg.used_sessions}/{pkg.total_sessions}</div>
                          <div className="text-xs text-[var(--muted-foreground)]">sesi terpakai</div>
                        </div>
                        <div className="w-24">
                          <div className="h-1.5 bg-white rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[var(--primary)] rounded-full"
                              style={{ width: `${(pkg.used_sessions / pkg.total_sessions) * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="history">
          <EmptyState icon={Clock} title="Riwayat kunjungan" description="Riwayat kunjungan akan muncul di sini" />
        </TabsContent>
      </Tabs>

      <EditOwnerModal owner={owner} open={editOpen} onClose={() => setEditOpen(false)} />
    </div>
  )
}

