'use client'

import React from "react"
import { cn, formatDateTime } from "@/lib/utils"

interface TimelineItem {
  id: string
  title: string
  description?: string
  date: string
  icon?: React.ReactNode
  variant?: "default" | "success" | "warning" | "danger"
  extra?: React.ReactNode
}

interface TimelineProps {
  items: TimelineItem[]
  className?: string
}

const VARIANT_STYLES = {
  default: "bg-blue-100 text-blue-600",
  success: "bg-emerald-100 text-emerald-600",
  warning: "bg-amber-100 text-amber-600",
  danger: "bg-red-100 text-red-600",
}

const LINE_STYLES = {
  default: "bg-blue-200",
  success: "bg-emerald-200",
  warning: "bg-amber-200",
  danger: "bg-red-200",
}

export function Timeline({ items, className }: TimelineProps) {
  return (
    <ol className={cn("relative space-y-0", className)}>
      {items.map((item, i) => {
        const variant = item.variant ?? "default"
        const isLast = i === items.length - 1
        return (
          <li key={item.id} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className={cn("h-8 w-8 rounded-full flex items-center justify-center shrink-0 mt-0.5", VARIANT_STYLES[variant])}>
                {item.icon ?? <span className="h-2 w-2 rounded-full bg-current" />}
              </div>
              {!isLast && <div className={cn("w-0.5 flex-1 mt-1", LINE_STYLES[variant])} />}
            </div>
            <div className={cn("pb-6 flex-1", isLast && "pb-0")}>
              <div className="flex items-start justify-between gap-2">
                <div className="font-medium text-sm">{item.title}</div>
                <div className="text-xs text-[var(--muted-foreground)] shrink-0">{formatDateTime(item.date)}</div>
              </div>
              {item.description && (
                <div className="text-sm text-[var(--muted-foreground)] mt-1">{item.description}</div>
              )}
              {item.extra && <div className="mt-2">{item.extra}</div>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
