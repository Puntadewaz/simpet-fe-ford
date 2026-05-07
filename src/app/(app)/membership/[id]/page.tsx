'use client'

import React from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Crown, Star, Package, Syringe, Scissors, Stethoscope, Calendar } from "lucide-react"
import { Button, Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui"
import { MOCK_MEMBERSHIPS, MOCK_OWNERS } from "@/lib/mock-data"
import { MEMBERSHIP_TIER_CONFIG } from "@/lib/constants"
import { formatDate } from "@/lib/utils"
import type { MembershipPackage } from "@/types"

const PACKAGE_ICONS: Record<string, React.ElementType> = {
  grooming: Scissors,
  vaccine: Syringe,
  veterinary: Stethoscope,
}

const POINTS_HISTORY = [
  { id: 1, description: "Kunjungan Vaksinasi", points: +150, date: "2025-04-10" },
  { id: 2, description: "Grooming Full Package", points: +250, date: "2025-03-22" },
  { id: 3, description: "Redeem Diskon 10%", points: -500, date: "2025-03-01" },
  { id: 4, description: "Konsultasi Dokter", points: +100, date: "2025-02-15" },
  { id: 5, description: "Pembelian Obat", points: +75, date: "2025-01-30" },
]

function PackageCard({ pkg }: { pkg: MembershipPackage }) {
  const Icon = PACKAGE_ICONS[pkg.type] ?? Package
  const progress = Math.round((pkg.used_sessions / pkg.total_sessions) * 100)
  const remaining = pkg.total_sessions - pkg.used_sessions

  return (
    <div className="border border-[var(--border)] rounded-xl p-3 space-y-2">
      <div className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-lg bg-[var(--muted)] flex items-center justify-center">
          <Icon className="h-4 w-4 text-[var(--primary)]" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm truncate">{pkg.name}</div>
          {pkg.expiry_date && (
            <div className="text-xs text-[var(--muted-foreground)] flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              Berlaku s/d {formatDate(pkg.expiry_date)}
            </div>
          )}
        </div>
        <Badge variant={remaining > 0 ? "default" : "secondary"} className="text-xs flex-shrink-0">
          {remaining > 0 ? `${remaining} sisa` : "Habis"}
        </Badge>
      </div>
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-[var(--muted-foreground)]">
          <span>Terpakai: {pkg.used_sessions}/{pkg.total_sessions} sesi</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 bg-[var(--muted)] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--primary)] transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  )
}

export default function MembershipDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const membership = MOCK_MEMBERSHIPS.find(m => m.id === id)
  if (!membership) {
    return (
      <div className="text-center py-16 text-[var(--muted-foreground)]">
        <Crown className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p>Data membership tidak ditemukan.</p>
        <Button variant="outline" className="mt-4" onClick={() => router.back()}>Kembali</Button>
      </div>
    )
  }

  const owner = MOCK_OWNERS.find(o => o.id === membership.owner_id)
  const tierConfig = MEMBERSHIP_TIER_CONFIG[membership.tier]

  return (
    <div className="max-w-3xl mx-auto">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] mb-5"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </button>

      {/* Hero header card */}
      <Card className={`mb-4 border-2 ${tierConfig.border}`}>
        <CardContent className="pt-5 pb-5">
          <div className="flex items-center gap-4">
            <div className={`h-16 w-16 rounded-2xl flex items-center justify-center ${tierConfig.bg} border ${tierConfig.border} flex-shrink-0`}>
              <Crown className={`h-8 w-8 ${tierConfig.color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold truncate">{owner?.name ?? "—"}</h2>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${tierConfig.bg} ${tierConfig.color} ${tierConfig.border}`}>
                  <Crown className="h-3 w-3" />
                  {tierConfig.label}
                </span>
                <Badge variant={membership.is_active ? "default" : "secondary"} className="text-xs">
                  {membership.is_active ? "Aktif" : "Non-aktif"}
                </Badge>
              </div>
              {owner && <div className="text-sm text-[var(--muted-foreground)] mt-0.5">{owner.phone} · {owner.email}</div>}
              <div className="text-xs text-[var(--muted-foreground)] mt-1">
                {formatDate(membership.start_date)}
                {membership.end_date && ` – ${formatDate(membership.end_date)}`}
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-3xl font-bold">{membership.points.toLocaleString("id-ID")}</div>
              <div className="text-xs text-[var(--muted-foreground)] flex items-center gap-1 justify-end">
                <Star className="h-3 w-3 text-yellow-500" />
                Total Points
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Packages */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Package className="h-4 w-4 text-[var(--primary)]" />
              Paket Layanan
            </CardTitle>
          </CardHeader>
          <CardContent>
            {membership.packages && membership.packages.length > 0 ? (
              <div className="space-y-3">
                {membership.packages.map(pkg => (
                  <PackageCard key={pkg.id} pkg={pkg} />
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-[var(--muted-foreground)] text-sm">
                <Package className="h-8 w-8 mx-auto mb-2 opacity-30" />
                Belum ada paket layanan aktif
              </div>
            )}
          </CardContent>
        </Card>

        {/* Points history */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Star className="h-4 w-4 text-yellow-500" />
              Riwayat Poin
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {POINTS_HISTORY.map(h => (
                <div key={h.id} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
                  <div>
                    <div className="text-sm font-medium">{h.description}</div>
                    <div className="text-xs text-[var(--muted-foreground)]">{formatDate(h.date)}</div>
                  </div>
                  <span className={`font-semibold text-sm ${h.points > 0 ? "text-emerald-600" : "text-red-500"}`}>
                    {h.points > 0 ? "+" : ""}{h.points.toLocaleString("id-ID")}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
