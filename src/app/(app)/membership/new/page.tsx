'use client'

import React from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { ArrowLeft, Crown } from "lucide-react"
import { Button, Card, CardContent, CardHeader, CardTitle, FormField, Select, Input } from "@/components/ui"
import { MOCK_OWNERS } from "@/lib/mock-data"
import { MEMBERSHIP_TIER_CONFIG } from "@/lib/constants"
import type { MembershipTier } from "@/types"

const TIERS: MembershipTier[] = ["bronze", "silver", "gold", "platinum"]

const today = new Date().toISOString().split("T")[0]

const schema = z.object({
  owner_id: z.string().min(1, "Pilih pemilik"),
  tier: z.enum(["bronze", "silver", "gold", "platinum"] as const),
  start_date: z.string().min(1, "Pilih tanggal mulai"),
  end_date: z.string().optional(),
})
type FormData = z.infer<typeof schema>

export default function NewMembershipPage() {
  const router = useRouter()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { tier: "bronze", start_date: today },
  })

  const onSubmit = async (_data: FormData) => {
    await new Promise((r) => setTimeout(r, 400))
    toast.success("Member berhasil ditambahkan")
    router.push("/membership")
  }

  return (
    <div className="max-w-xl mx-auto">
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
            <Crown className="h-5 w-5 text-[var(--primary)]" />
            Tambah Member Baru
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormField label="Pemilik" required error={errors.owner_id?.message}>
              <Select {...register("owner_id")}>
                <option value="">-- Pilih Pemilik --</option>
                {MOCK_OWNERS.map(o => (
                  <option key={o.id} value={o.id}>{o.name} Â· {o.phone}</option>
                ))}
              </Select>
            </FormField>

            <FormField label="Tier Membership" required error={errors.tier?.message}>
              <Select {...register("tier")}>
                {TIERS.map(tier => (
                  <option key={tier} value={tier}>{MEMBERSHIP_TIER_CONFIG[tier].label}</option>
                ))}
              </Select>
            </FormField>

            {/* Tier visual preview */}
            <div className="grid grid-cols-4 gap-2">
              {TIERS.map(tier => {
                const cfg = MEMBERSHIP_TIER_CONFIG[tier]
                return (
                  <div key={tier} className={`rounded-xl px-3 py-2 text-center border ${cfg.bg} ${cfg.border}`}>
                    <Crown className={`h-5 w-5 mx-auto mb-1 ${cfg.color}`} />
                    <div className={`text-xs font-semibold ${cfg.color}`}>{cfg.label}</div>
                  </div>
                )
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Tanggal Mulai" required error={errors.start_date?.message}>
                <Input {...register("start_date")} type="date" />
              </FormField>
              <FormField label="Tanggal Berakhir" error={errors.end_date?.message}>
                <Input {...register("end_date")} type="date" />
              </FormField>
            </div>

            <div className="flex gap-2 pt-2 justify-end border-t border-[var(--border)]">
              <Button type="button" variant="outline" onClick={() => router.back()}>Batal</Button>
              <Button type="submit" disabled={isSubmitting}>
                <Crown className="h-4 w-4" />
                {isSubmitting ? "Menyimpan..." : "Tambah Member"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

