'use client'

import React, { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import {
  ArrowLeft, Save, CheckCircle, PawPrint, Stethoscope, Weight,
  Thermometer, Activity, Pill, Paperclip, ChevronDown, ChevronUp,
  FileText, User2, AlertTriangle,
} from "lucide-react"
import { emrService } from "@/services/emr.service"
import { ErrorState } from "@/components/shared"
import { Button, Card, CardContent, CardHeader, CardTitle, Badge, Textarea, Input, FormField, Skeleton } from "@/components/ui"
import { formatDate, formatDateTime } from "@/lib/utils"
import { toast } from "sonner"
import { MOCK_EMRS } from "@/lib/mock-data"
import type { EMR } from "@/types"

const MOCK_EMR = MOCK_EMRS[0]

function Section({ title, icon: Icon, children, defaultOpen = true }: {
  title: string
  icon?: React.ComponentType<{ className?: string }>
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <Card className="mb-4">
      <button
        className="flex items-center justify-between w-full px-5 py-4 text-left"
        onClick={() => setOpen(!open)}
      >
        <div className="flex items-center gap-2 font-semibold text-sm">
          {Icon && <Icon className="h-4 w-4 text-[var(--primary)]" />}
          {title}
        </div>
        {open ? <ChevronUp className="h-4 w-4 text-[var(--muted-foreground)]" /> : <ChevronDown className="h-4 w-4 text-[var(--muted-foreground)]" />}
      </button>
      {open && <CardContent className="pt-0 pb-5">{children}</CardContent>}
    </Card>
  )
}

export default function EMRDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [emrStatus, setEmrStatus] = useState<"draft" | "finalized">(MOCK_EMR.status)
  const [saving, setSaving] = useState(false)

  const { data: emr, isLoading } = useQuery({
    queryKey: ["emr", id],
    queryFn: () => Promise.resolve(MOCK_EMR),
    initialData: MOCK_EMR,
    staleTime: Infinity,
  })

  if (isLoading) return <Skeleton className="h-96 w-full rounded-xl" />
  if (!emr) return <ErrorState message="EMR tidak ditemukan" onRetry={() => router.back()} />

  const pet = emr.pet

  const handleSaveDraft = async () => {
    setSaving(true)
    await new Promise((r) => setTimeout(r, 400))
    setSaving(false)
    toast.success("Draft EMR berhasil disimpan")
  }

  const handleFinalize = async () => {
    setSaving(true)
    await new Promise((r) => setTimeout(r, 500))
    setSaving(false)
    setEmrStatus("finalized")
    toast.success("EMR berhasil difinalisasi")
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => router.back()} className="flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </button>
        <div className="ml-auto flex gap-2">
          {emrStatus === "draft" && (
            <>
              <Button variant="outline" size="sm" disabled={saving} onClick={handleSaveDraft}>
                <Save className="h-4 w-4" />
                {saving ? "Menyimpan..." : "Simpan Draft"}
              </Button>
              <Button size="sm" disabled={saving} onClick={handleFinalize}>
                <CheckCircle className="h-4 w-4" />
                Finalisasi
              </Button>
            </>
          )}
          <Badge variant={emrStatus === "finalized" ? "success" : "warning"}>
            {emrStatus === "finalized" ? "Finalized" : "Draft"}
          </Badge>
        </div>
      </div>

      {/* Sticky Patient Info */}
      <Card className="mb-5 bg-blue-50 border-blue-200">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-start gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-orange-100 flex items-center justify-center text-lg font-bold text-orange-600">
                {pet?.name?.[0]}
              </div>
              <div>
                <div className="font-bold">{pet?.name} <span className="font-normal text-sm text-[var(--muted-foreground)]">· {pet?.species} · {pet?.breed}</span></div>
                <div className="text-sm text-[var(--muted-foreground)]">
                  {pet?.gender === "male" ? "♂ Jantan" : "♀ Betina"} · {pet?.date_of_birth && `${new Date().getFullYear() - new Date(pet.date_of_birth).getFullYear()} thn`}
                </div>
                {pet?.owner && (
                  <div className="text-xs text-[var(--muted-foreground)] flex items-center gap-1">
                    <User2 className="h-3 w-3" />
                    {pet.owner.name} · {pet.owner.phone}
                  </div>
                )}
              </div>
            </div>
            {pet?.allergies && (
              <div className="flex items-center gap-1 bg-red-100 text-red-700 rounded-full px-2.5 py-1 text-xs font-medium border border-red-200">
                <AlertTriangle className="h-3 w-3" />
                Alergi: {pet.allergies}
              </div>
            )}
            <div className="ml-auto text-right text-sm text-[var(--muted-foreground)]">
              <div className="flex items-center gap-1"><Stethoscope className="h-3.5 w-3.5" />{emr.doctor?.name}</div>
              <div>{formatDate(emr.visit_date)}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chief Complaint */}
      <Section title="Keluhan Utama" icon={FileText}>
        <Textarea
          defaultValue={emr.chief_complaint}
          className="min-h-[80px]"
          placeholder="Keluhan utama pasien..."
          readOnly={emrStatus === "finalized"}
        />
      </Section>

      {/* SOAP */}
      <Section title="Subjektif" defaultOpen={false}>
        <Textarea defaultValue={emr.subjective} className="min-h-[100px]" placeholder="Subjective..." readOnly={emrStatus === "finalized"} />
      </Section>

      <Section title="Objektif" defaultOpen={false}>
        <Textarea defaultValue={emr.objective} className="min-h-[100px]" placeholder="Objective..." readOnly={emrStatus === "finalized"} />
      </Section>

      {/* Vital Signs */}
      <Section title="Tanda Vital" icon={Activity}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <FormField label="Suhu (°C)">
            <Input type="number" step="0.1" defaultValue={emr.vital_signs?.temperature} readOnly={emrStatus === "finalized"} />
          </FormField>
          <FormField label="Heart Rate (bpm)">
            <Input type="number" defaultValue={emr.vital_signs?.heart_rate} readOnly={emrStatus === "finalized"} />
          </FormField>
          <FormField label="Resp. Rate (brpm)">
            <Input type="number" defaultValue={emr.vital_signs?.respiratory_rate} readOnly={emrStatus === "finalized"} />
          </FormField>
          <FormField label="Berat (kg)">
            <Input type="number" step="0.1" defaultValue={emr.vital_signs?.weight_kg} readOnly={emrStatus === "finalized"} />
          </FormField>
        </div>
      </Section>

      {/* Assessment & Diagnosis */}
      <Section title="Assessment & Diagnosa" icon={Stethoscope}>
        <FormField label="Assessment" className="mb-3">
          <Textarea defaultValue={emr.assessment} className="min-h-[80px]" readOnly={emrStatus === "finalized"} />
        </FormField>
        {emr.diagnoses?.map((d) => (
          <div key={d.id} className="flex items-center gap-2 p-2 bg-[var(--muted)] rounded-lg mb-2">
            <Badge variant={d.type === "primary" ? "default" : "secondary"}>{d.type === "primary" ? "Primer" : "Sekunder"}</Badge>
            <span className="text-sm font-medium">{d.name}</span>
          </div>
        ))}
      </Section>

      {/* Prescriptions */}
      <Section title="Resep & Obat" icon={Pill}>
        <div className="space-y-2">
          {emr.prescriptions?.map((rx) => (
            <div key={rx.id} className="flex items-start justify-between gap-3 p-3 bg-[var(--muted)] rounded-lg">
              <div>
                <div className="font-medium text-sm">{rx.drug_name}</div>
                <div className="text-xs text-[var(--muted-foreground)]">{rx.dosage} · {rx.frequency} · {rx.duration}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold">{rx.quantity} pcs</div>
                <Badge variant={rx.status === "dispensed" ? "success" : rx.status === "verified" ? "info" : "warning"}>
                  {rx.status}
                </Badge>
              </div>
            </div>
          ))}
          {!emr.prescriptions?.length && <span className="text-sm text-[var(--muted-foreground)]">Belum ada resep</span>}
        </div>
      </Section>

      {/* Follow-up */}
      <Section title="Rekomendasi & Follow-up" defaultOpen={false}>
        <Textarea defaultValue={emr.follow_up} className="min-h-[80px]" placeholder="Saran follow-up..." readOnly={emrStatus === "finalized"} />
      </Section>
    </div>
  )
}
