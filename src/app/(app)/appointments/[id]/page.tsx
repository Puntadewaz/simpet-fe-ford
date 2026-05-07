'use client'

import React, { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  ArrowLeft, Calendar, Clock, User, PawPrint, Phone,
  Stethoscope, Scissors, Hotel, FileText, CheckCircle2,
  XCircle, AlertCircle, ClipboardList, ChevronRight,
} from "lucide-react"
import {
  Button, Card, CardContent, CardHeader, CardTitle,
  Badge, Avatar, Skeleton,
} from "@/components/ui"
import { APPOINTMENT_STATUS_CONFIG } from "@/lib/constants"
import { formatDateTime, formatDate, initials } from "@/lib/utils"
import { MOCK_APPOINTMENTS } from "@/lib/mock-data"
import type { Appointment, AppointmentStatus } from "@/types"
import Link from "next/link"

// ─── Mock ─────────────────────────────────────────────────────────────────────

const MOCK_APT = MOCK_APPOINTMENTS[0]

// ─── Status Flow ──────────────────────────────────────────────────────────────

const STATUS_TRANSITIONS: Partial<Record<AppointmentStatus, { next: AppointmentStatus; label: string; variant: "default" | "destructive" | "outline" }[]>> = {
  pending: [
    { next: "confirmed", label: "Konfirmasi", variant: "default" },
    { next: "cancelled", label: "Batalkan", variant: "destructive" },
    { next: "no_show", label: "Tidak Hadir", variant: "outline" },
  ],
  confirmed: [
    { next: "checked_in", label: "Check In", variant: "default" },
    { next: "cancelled", label: "Batalkan", variant: "destructive" },
    { next: "no_show", label: "Tidak Hadir", variant: "outline" },
  ],
  checked_in: [
    { next: "ongoing", label: "Mulai Pemeriksaan", variant: "default" },
    { next: "cancelled", label: "Batalkan", variant: "destructive" },
  ],
  ongoing: [
    { next: "completed", label: "Selesai", variant: "default" },
  ],
}

// ─── Type Icon ─────────────────────────────────────────────────────────────────

function AppointmentTypeIcon({ type }: { type: string }) {
  if (type === "grooming") return <Scissors className="h-4 w-4" />
  if (type === "boarding") return <Hotel className="h-4 w-4" />
  return <Stethoscope className="h-4 w-4" />
}

function typeLabel(type: string) {
  if (type === "grooming") return "Grooming"
  if (type === "boarding") return "Boarding"
  return "Veterinary"
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AppointmentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [status, setStatus] = useState<AppointmentStatus>(MOCK_APT.status)

  const { data: apt, isLoading } = useQuery({
    queryKey: ["appointment", id],
    queryFn: () => Promise.resolve({ ...MOCK_APT, status }),
    initialData: { ...MOCK_APT, status },
    staleTime: Infinity,
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48 rounded-lg" />
        <Skeleton className="h-48 w-full rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
      </div>
    )
  }

  if (!apt) {
    return (
      <div className="text-center py-16">
        <p className="text-[var(--muted-foreground)]">Appointment tidak ditemukan</p>
        <Button className="mt-4" onClick={() => router.back()}>Kembali</Button>
      </div>
    )
  }

  const statusCfg = APPOINTMENT_STATUS_CONFIG[status]
  const transitions = STATUS_TRANSITIONS[status] ?? []

  const handleStatusChange = (next: AppointmentStatus) => {
    setStatus(next)
    const cfg = APPOINTMENT_STATUS_CONFIG[next]
    toast.success(`Status diubah menjadi ${cfg.label}`)
  }

  return (
    <div className="space-y-5">
      {/* Back */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Appointments
      </button>

      {/* Header */}
      <Card>
        <CardContent className="pt-5">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${
                apt.type === "grooming" ? "bg-purple-100 text-purple-700" :
                apt.type === "boarding" ? "bg-amber-100 text-amber-700" :
                "bg-cyan-100 text-cyan-700"
              }`}>
                <AppointmentTypeIcon type={apt.type} />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg font-bold">{typeLabel(apt.type)}</h1>
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${statusCfg.bg} ${statusCfg.color}`}>
                    {statusCfg.label}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1 text-sm text-[var(--muted-foreground)]">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDateTime(apt.scheduled_at)}
                  </span>
                  {apt.duration_min && (
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {apt.duration_min} menit
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            {transitions.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {transitions.map((t) => (
                  <Button
                    key={t.next}
                    size="sm"
                    variant={t.variant}
                    onClick={() => handleStatusChange(t.next)}
                  >
                    {t.next === "completed" && <CheckCircle2 className="h-4 w-4" />}
                    {t.next === "cancelled" && <XCircle className="h-4 w-4" />}
                    {t.next === "no_show" && <AlertCircle className="h-4 w-4" />}
                    {t.label}
                  </Button>
                ))}
              </div>
            )}
          </div>

          {/* Complaint */}
          {apt.chief_complaint && (
            <div className="mt-4 p-3 bg-[var(--muted)] rounded-lg">
              <div className="text-xs font-semibold text-[var(--muted-foreground)] mb-1 uppercase tracking-wide">
                Keluhan Utama
              </div>
              <p className="text-sm">{apt.chief_complaint}</p>
            </div>
          )}
          {apt.notes && (
            <div className="mt-2 p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-800">
              <div className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1 uppercase tracking-wide">
                Catatan
              </div>
              <p className="text-sm text-amber-800 dark:text-amber-300">{apt.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Pet */}
        {apt.pet && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <PawPrint className="h-4 w-4 text-[var(--primary)]" />
                Pasien
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Link
                href={`/pets/${apt.pet_id}`}
                className="flex items-center gap-3 group"
              >
                <Avatar
                  src={apt.pet.avatar}
                  fallback={apt.pet.name[0]}
                  size="md"
                  className="bg-orange-100 text-orange-700"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold group-hover:text-[var(--primary)] transition-colors">
                    {apt.pet.name}
                  </div>
                  <div className="text-sm text-[var(--muted-foreground)]">
                    {apt.pet.species} · {apt.pet.breed}
                  </div>
                  {apt.pet.weight_kg && (
                    <div className="text-xs text-[var(--muted-foreground)]">
                      {apt.pet.weight_kg} kg
                    </div>
                  )}
                </div>
                <ChevronRight className="h-4 w-4 text-[var(--muted-foreground)] group-hover:text-[var(--primary)] transition-colors" />
              </Link>
              {(apt.pet.allergies || apt.pet.chronic_diseases) && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {apt.pet.allergies && (
                    <span className="text-xs bg-red-50 text-red-700 border border-red-200 rounded-full px-2 py-0.5">
                      ⚠️ Alergi: {apt.pet.allergies}
                    </span>
                  )}
                  {apt.pet.chronic_diseases && (
                    <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 rounded-full px-2 py-0.5">
                      ⚠️ {apt.pet.chronic_diseases}
                    </span>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Owner */}
        {apt.owner && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <User className="h-4 w-4 text-[var(--primary)]" />
                Pemilik
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Link
                href={`/owners/${apt.owner_id}`}
                className="flex items-center gap-3 group"
              >
                <Avatar
                  src={undefined}
                  fallback={initials(apt.owner.name)}
                  size="md"
                  className="bg-blue-100 text-blue-700"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold group-hover:text-[var(--primary)] transition-colors">
                    {apt.owner.name}
                  </div>
                  <div className="text-sm text-[var(--muted-foreground)] flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    {apt.owner.phone}
                  </div>
                  {apt.owner.email && (
                    <div className="text-xs text-[var(--muted-foreground)]">{apt.owner.email}</div>
                  )}
                </div>
                <ChevronRight className="h-4 w-4 text-[var(--muted-foreground)] group-hover:text-[var(--primary)] transition-colors" />
              </Link>
            </CardContent>
          </Card>
        )}
      </div>

      {/* EMR Link / Actions */}
      <Card>
        <CardContent className="pt-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-[var(--primary)]" />
              <span className="font-medium text-sm">Rekam Medis (EMR)</span>
            </div>
            <div className="flex gap-2">
              {(status === "ongoing" || status === "completed") ? (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => router.push(`/emr?appointment_id=${apt.id}`)}
                  >
                    <FileText className="h-4 w-4" />
                    Lihat EMR
                  </Button>
                  {status === "ongoing" && (
                    <Button
                      size="sm"
                      onClick={() => router.push(`/emr/new?appointment_id=${apt.id}&pet_id=${apt.pet_id}`)}
                    >
                      <FileText className="h-4 w-4" />
                      Buat EMR
                    </Button>
                  )}
                </>
              ) : (
                <span className="text-sm text-[var(--muted-foreground)]">
                  EMR tersedia setelah pemeriksaan dimulai
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Metadata */}
      <div className="text-xs text-[var(--muted-foreground)] flex flex-wrap gap-4 px-1">
        <span>ID: <span className="font-mono">{apt.id}</span></span>
        <span>Dibuat: {formatDate(apt.created_at)}</span>
        <span>Diperbarui: {formatDate(apt.updated_at)}</span>
      </div>
    </div>
  )
}
