'use client'

import React from "react"
import { cn, formatDateTime } from "@/lib/utils"
import type { Notification } from "@/types"
import { Bell, Syringe, Scissors, Hotel, CreditCard, AlertCircle } from "lucide-react"

const NOTIFICATION_ICONS = {
  appointment_reminder: Bell,
  vaccine_reminder: Syringe,
  grooming_reminder: Scissors,
  boarding_update: Hotel,
  payment_due: CreditCard,
  system: AlertCircle,
}

export function NotificationItem({
  notification,
  onRead,
}: {
  notification: Notification
  onRead?: (id: string) => void
}) {
  const Icon = NOTIFICATION_ICONS[notification.type]
  return (
    <div
      className={cn(
        "flex items-start gap-3 p-3 rounded-lg cursor-pointer hover:bg-[var(--muted)] transition-colors",
        !notification.is_read && "bg-blue-50"
      )}
      onClick={() => onRead?.(notification.id)}
    >
      <div className={cn(
        "h-9 w-9 rounded-full flex items-center justify-center shrink-0",
        notification.is_read ? "bg-gray-100 text-gray-500" : "bg-blue-100 text-blue-600"
      )}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium">{notification.title}</div>
        <div className="text-xs text-[var(--muted-foreground)] mt-0.5 line-clamp-2">{notification.message}</div>
        <div className="text-xs text-[var(--muted-foreground)] mt-1">{formatDateTime(notification.created_at)}</div>
      </div>
      {!notification.is_read && (
        <div className="h-2 w-2 rounded-full bg-[var(--primary)] shrink-0 mt-1.5" />
      )}
    </div>
  )
}
