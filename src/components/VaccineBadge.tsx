'use client'

import React from "react"
import { cn, formatDate } from "@/lib/utils"
import { VACCINE_STATUS_CONFIG } from "@/lib/constants"
import type { Vaccination } from "@/types"
import { Syringe, AlertTriangle, CheckCircle2 } from "lucide-react"

export function VaccineBadge({ vaccination }: { vaccination: Vaccination }) {
  const cfg = VACCINE_STATUS_CONFIG[vaccination.status]
  const Icon = vaccination.status === "completed" ? CheckCircle2 : vaccination.status === "overdue" ? AlertTriangle : Syringe
  return (
    <div className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium", cfg.bg, cfg.color)}>
      <Icon className="h-3 w-3" />
      <span>{vaccination.vaccine_name}</span>
      {vaccination.next_due_at && vaccination.status !== "completed" && (
        <span className="opacity-70">· {formatDate(vaccination.next_due_at)}</span>
      )}
    </div>
  )
}
