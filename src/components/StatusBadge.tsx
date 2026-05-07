'use client'

import React from "react"
import { cn } from "@/lib/utils"
import {
  APPOINTMENT_STATUS_CONFIG,
  VACCINE_STATUS_CONFIG,
  BILLING_STATUS_CONFIG,
  ROOM_STATUS_CONFIG,
  GROOMING_STATUS_CONFIG,
  DRUG_STATUS_CONFIG,
} from "@/lib/constants"
import type { AppointmentStatus, VaccineStatus, BillingStatus, RoomStatus, GroomingStatus, DrugStatus } from "@/types"

type StatusType =
  | { type: "appointment"; status: AppointmentStatus }
  | { type: "vaccine"; status: VaccineStatus }
  | { type: "billing"; status: BillingStatus }
  | { type: "room"; status: RoomStatus }
  | { type: "grooming"; status: GroomingStatus }
  | { type: "drug"; status: DrugStatus }

function getConfig(props: StatusType): { label: string; color: string; bg: string } {
  if (props.type === "appointment") return APPOINTMENT_STATUS_CONFIG[props.status]
  if (props.type === "vaccine") return VACCINE_STATUS_CONFIG[props.status]
  if (props.type === "billing") return BILLING_STATUS_CONFIG[props.status]
  if (props.type === "room") return ROOM_STATUS_CONFIG[props.status]
  if (props.type === "grooming") return GROOMING_STATUS_CONFIG[props.status]
  return DRUG_STATUS_CONFIG[props.status]
}

export function StatusBadge(props: StatusType & { className?: string; dot?: boolean }) {
  const { className, dot } = props
  const { label, color, bg } = getConfig(props)
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold", bg, color, className)}>
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full bg-current")} />}
      {label}
    </span>
  )
}
