'use client'

import React from "react"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui"
import { AlertCircle, RefreshCw } from "lucide-react"

// ─── PageHeader ───────────────────────────────────────────────────────────────

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--foreground)]">{title}</h1>
        {description && <p className="text-sm text-[var(--muted-foreground)] mt-0.5">{description}</p>}
      </div>
      {children && <div className="flex items-center gap-2 flex-wrap">{children}</div>}
    </div>
  )
}

// ─── StatCard ─────────────────────────────────────────────────────────────────

export function StatCard({
  title,
  value,
  sub,
  icon: Icon,
  trend,
  color = "blue",
  loading,
}: {
  title: string
  value: string | number
  sub?: string
  icon?: React.ComponentType<{ className?: string }>
  trend?: { value: number; label: string }
  color?: "blue" | "emerald" | "amber" | "red" | "purple" | "cyan"
  loading?: boolean
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
    purple: "bg-purple-50 text-purple-600",
    cyan: "bg-cyan-50 text-cyan-600",
  }[color]

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-[var(--border)] p-4 sm:p-5">
        <Skeleton className="h-4 w-24 mb-3" />
        <Skeleton className="h-8 w-16 mb-2" />
        <Skeleton className="h-3 w-20" />
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-[var(--border)] p-4 sm:p-5 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-sm text-[var(--muted-foreground)] font-medium">{title}</div>
          <div className="text-xl sm:text-2xl font-bold mt-1 break-words">{value}</div>
          {sub && <div className="text-xs text-[var(--muted-foreground)] mt-1">{sub}</div>}
          {trend && (
            <div className={cn("text-xs mt-1 font-medium", trend.value >= 0 ? "text-emerald-600" : "text-red-500")}>
              {trend.value >= 0 ? "↑" : "↓"} {Math.abs(trend.value)}% {trend.label}
            </div>
          )}
        </div>
        {Icon && (
          <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center", colors)}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  )
}

// ─── EmptyState ───────────────────────────────────────────────────────────────

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: React.ComponentType<{ className?: string }>
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      {Icon && (
        <div className="h-14 w-14 rounded-full bg-[var(--muted)] flex items-center justify-center mb-4">
          <Icon className="h-7 w-7 text-[var(--muted-foreground)]" />
        </div>
      )}
      <div className="font-semibold text-[var(--foreground)]">{title}</div>
      {description && <div className="text-sm text-[var(--muted-foreground)] mt-1 max-w-xs">{description}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

// ─── ErrorState ───────────────────────────────────────────────────────────────

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="h-14 w-14 rounded-full bg-red-50 flex items-center justify-center mb-4">
        <AlertCircle className="h-7 w-7 text-red-500" />
      </div>
      <div className="font-semibold text-[var(--foreground)]">Terjadi Kesalahan</div>
      <div className="text-sm text-[var(--muted-foreground)] mt-1">{message ?? "Gagal memuat data"}</div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--primary)] text-white text-sm hover:bg-blue-700 transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          Coba Lagi
        </button>
      )}
    </div>
  )
}

// ─── DataTable ────────────────────────────────────────────────────────────────

export interface Column<T> {
  key: string
  header: string
  cell: (row: T) => React.ReactNode
  sortable?: boolean
  width?: string
}

interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  loading?: boolean
  onRowClick?: (row: T) => void
  emptyMessage?: string
}

export function DataTable<T extends { id: string }>({
  columns,
  data,
  loading,
  onRowClick,
  emptyMessage = "Tidak ada data",
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-[var(--border)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px]">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--muted)]">
                {columns.map((col) => (
                  <th key={col.key} className="px-3 sm:px-4 py-3 text-left text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wide">
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-[var(--border)]">
                  {columns.map((col) => (
                    <td key={col.key} className="px-3 sm:px-4 py-3">
                      <Skeleton className="h-4 w-full" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  if (!data.length) {
    return (
      <div className="bg-white rounded-xl border border-[var(--border)]">
        <EmptyState title={emptyMessage} />
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-[var(--border)] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px]">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--muted)]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-3 sm:px-4 py-3 text-left text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wide whitespace-nowrap"
                  style={col.width ? { width: col.width } : undefined}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr
                key={row.id}
                className={cn(
                  "border-b border-[var(--border)] hover:bg-[var(--muted)] transition-colors",
                  onRowClick && "cursor-pointer"
                )}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-3 sm:px-4 py-3 text-sm">
                    {col.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── SearchInput ──────────────────────────────────────────────────────────────

export function SearchInput({
  value,
  onChange,
  placeholder = "Cari...",
  className,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  className?: string
}) {
  return (
    <div className={cn("relative", className)}>
      <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
      </svg>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-9 pl-9 pr-4 text-sm rounded-lg border border-[var(--border)] bg-white focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
      />
    </div>
  )
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export function Pagination({
  page,
  total,
  perPage = 20,
  onPage,
}: {
  page: number
  total: number
  perPage?: number
  onPage: (p: number) => void
}) {
  const lastPage = Math.ceil(total / perPage)
  if (lastPage <= 1) return null

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm text-[var(--muted-foreground)] pt-4">
      <span>{(page - 1) * perPage + 1}–{Math.min(page * perPage, total)} dari {total}</span>
      <div className="flex items-center gap-1">
        <button
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          className="h-8 w-8 rounded-md border border-[var(--border)] flex items-center justify-center hover:bg-[var(--muted)] disabled:opacity-40 disabled:cursor-not-allowed"
        >‹</button>
        <span className="px-3 py-1 rounded-md bg-[var(--primary)] text-white text-xs">{page}</span>
        <button
          disabled={page >= lastPage}
          onClick={() => onPage(page + 1)}
          className="h-8 w-8 rounded-md border border-[var(--border)] flex items-center justify-center hover:bg-[var(--muted)] disabled:opacity-40 disabled:cursor-not-allowed"
        >›</button>
      </div>
    </div>
  )
}
