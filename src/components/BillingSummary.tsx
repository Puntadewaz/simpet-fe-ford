'use client'

import React from "react"
import { cn, formatCurrency } from "@/lib/utils"
import type { Invoice } from "@/types"
import { StatusBadge } from "./StatusBadge"
import { Receipt, ChevronRight } from "lucide-react"

interface BillingSummaryProps {
  invoice: Invoice
  onPay?: () => void
  compact?: boolean
}

export function BillingSummary({ invoice, onPay, compact = false }: BillingSummaryProps) {
  return (
    <div className="bg-white rounded-xl border border-[var(--border)] p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-[var(--muted-foreground)]" />
          <span className="text-sm font-semibold">{invoice.invoice_number}</span>
        </div>
        <StatusBadge type="billing" status={invoice.status} />
      </div>

      {!compact && (
        <div className="space-y-1 mb-3">
          {invoice.items.map((item) => (
            <div key={item.id} className="flex justify-between text-xs text-[var(--muted-foreground)]">
              <span>{item.name} × {item.quantity}</span>
              <span>{formatCurrency(item.total)}</span>
            </div>
          ))}
        </div>
      )}

      <div className="border-t border-[var(--border)] pt-2 space-y-1">
        {invoice.discount > 0 && (
          <div className="flex justify-between text-xs text-emerald-600">
            <span>Diskon</span>
            <span>-{formatCurrency(invoice.discount)}</span>
          </div>
        )}
        {invoice.tax > 0 && (
          <div className="flex justify-between text-xs text-[var(--muted-foreground)]">
            <span>Pajak</span>
            <span>{formatCurrency(invoice.tax)}</span>
          </div>
        )}
        <div className="flex justify-between font-semibold text-sm">
          <span>Total</span>
          <span>{formatCurrency(invoice.total)}</span>
        </div>
        {invoice.status === "partial" && (
          <div className="flex justify-between text-xs text-amber-600">
            <span>Sisa Tagihan</span>
            <span>{formatCurrency(invoice.total - invoice.paid)}</span>
          </div>
        )}
      </div>

      {invoice.status !== "paid" && invoice.status !== "refunded" && onPay && (
        <button
          onClick={onPay}
          className="mt-3 w-full h-9 rounded-lg bg-[var(--primary)] text-white text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-1"
        >
          Bayar Sekarang <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
