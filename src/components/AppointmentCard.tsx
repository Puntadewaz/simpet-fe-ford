'use client'

import React from "react"
import { cn, formatDate, formatCurrency } from "@/lib/utils"
import type { Appointment } from "@/types"
import { StatusBadge } from "./StatusBadge"
import { Clock, PawPrint, User2, Stethoscope } from "lucide-react"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"

interface AppointmentCardProps {
  appointment: Appointment
  onClick?: () => void
  compact?: boolean
}

export function AppointmentCard({ appointment, onClick, compact = false }: AppointmentCardProps) {
  const time = format(new Date(appointment.scheduled_at), "HH:mm", { locale: localeId })
  const petName = appointment.pet?.name ?? "Unknown"
  const ownerName = appointment.owner?.name ?? "Unknown"
  const doctorName = appointment.doctor?.name

  return (
    <div
      onClick={onClick}
      className={cn(
        "bg-white rounded-xl border border-[var(--border)] hover:border-[var(--primary)] hover:shadow-sm transition-all cursor-pointer",
        compact ? "p-3" : "p-4"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-3 min-w-0">
          <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
            <PawPrint className="h-5 w-5 text-blue-500" />
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-sm">{petName}</div>
            <div className="text-xs text-[var(--muted-foreground)] flex items-center gap-1">
              <User2 className="h-3 w-3" />
              {ownerName}
            </div>
            {!compact && doctorName && (
              <div className="text-xs text-[var(--muted-foreground)] flex items-center gap-1 mt-0.5">
                <Stethoscope className="h-3 w-3" />
                {doctorName}
              </div>
            )}
          </div>
        </div>
        <StatusBadge type="appointment" status={appointment.status} />
      </div>
      <div className="mt-3 flex items-center gap-3 text-xs text-[var(--muted-foreground)]">
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {time}
        </span>
        {appointment.chief_complaint && (
          <span className="truncate">· {appointment.chief_complaint}</span>
        )}
      </div>
    </div>
  )
}
