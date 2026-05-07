'use client'

import React, { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Plus, Camera, ChevronRight, Scissors, CheckCircle } from "lucide-react"
import { PageHeader, EmptyState, DataTable, SearchInput } from "@/components/shared"
import { Button, Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui"
import { StatusBadge } from "@/components/StatusBadge"
import { formatCurrency } from "@/lib/utils"
import type { GroomingSession, GroomingStatus } from "@/types"
import { GROOMING_STATUS_CONFIG } from "@/lib/constants"
import { useRouter } from "next/navigation"
import { MOCK_GROOMING_SESSIONS as MOCK_SESSIONS } from "@/lib/mock-data"

const GROOMING_STEPS: GroomingStatus[] = ["waiting", "bathing", "drying", "grooming", "styling", "completed"]

const STEP_LABELS: Record<GroomingStatus, string> = {
  waiting: "Menunggu",
  bathing: "Mandi",
  drying: "Pengeringan",
  grooming: "Grooming",
  styling: "Styling",
  completed: "Selesai",
}

const STEP_COLORS: Record<GroomingStatus, string> = {
  waiting: "bg-slate-100 border-slate-200",
  bathing: "bg-blue-50 border-blue-200",
  drying: "bg-sky-50 border-sky-200",
  grooming: "bg-violet-50 border-violet-200",
  styling: "bg-pink-50 border-pink-200",
  completed: "bg-emerald-50 border-emerald-200",
}

const STEP_HEADER_COLORS: Record<GroomingStatus, string> = {
  waiting: "bg-slate-100 text-slate-700",
  bathing: "bg-blue-100 text-blue-700",
  drying: "bg-sky-100 text-sky-700",
  grooming: "bg-violet-100 text-violet-700",
  styling: "bg-pink-100 text-pink-700",
  completed: "bg-emerald-100 text-emerald-700",
}

export default function GroomingPage() {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [view, setView] = useState<"board" | "table">("board")
  const [sessions, setSessions] = useState<GroomingSession[]>(MOCK_SESSIONS)

  const filtered = sessions.filter(s =>
    !search || s.pet?.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.groomer?.name?.toLowerCase().includes(search.toLowerCase())
  )

  const byStep = Object.fromEntries(
    GROOMING_STEPS.map((step) => [step, filtered.filter((s) => s.status === step)])
  ) as Record<GroomingStatus, GroomingSession[]>

  const totalActive = sessions.filter(s => s.status !== "completed").length
  const totalCompleted = sessions.filter(s => s.status === "completed").length

  function advanceStatus(session: GroomingSession) {
    const idx = GROOMING_STEPS.indexOf(session.status)
    if (idx < GROOMING_STEPS.length - 1) {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === session.id ? { ...s, status: GROOMING_STEPS[idx + 1] } : s
        )
      )
    }
  }

  return (
    <div>
      <PageHeader title="Grooming" description={`${totalActive} sesi aktif · ${totalCompleted} selesai`}>
        <Button size="sm" onClick={() => router.push("/grooming/new")}>
          <Plus className="h-4 w-4" />
          Booking Grooming
        </Button>
      </PageHeader>

      <div className="flex items-center gap-3 mb-5">
        <SearchInput value={search} onChange={setSearch} placeholder="Cari hewan atau groomer..." className="max-w-xs" />
        <div className="ml-auto flex gap-1">
          <button
            onClick={() => setView("board")}
            className={`h-9 px-3 rounded-lg border text-xs font-medium ${view === "board" ? "bg-[var(--primary)] text-white border-[var(--primary)]" : "border-[var(--border)] hover:bg-[var(--muted)]"}`}
          >
            Kanban
          </button>
          <button
            onClick={() => setView("table")}
            className={`h-9 px-3 rounded-lg border text-xs font-medium ${view === "table" ? "bg-[var(--primary)] text-white border-[var(--primary)]" : "border-[var(--border)] hover:bg-[var(--muted)]"}`}
          >
            Table
          </button>
        </div>
      </div>

      {view === "board" ? (
        <div className="flex gap-3 overflow-x-auto pb-4 -mx-1 px-1">
          {GROOMING_STEPS.map((step) => {
            const cards = byStep[step]
            return (
              <div key={step} className="flex-shrink-0 w-52">
                {/* Column header */}
                <div className={`flex items-center justify-between px-3 py-2 rounded-t-xl ${STEP_HEADER_COLORS[step]}`}>
                  <span className="text-xs font-bold uppercase tracking-wide">{STEP_LABELS[step]}</span>
                  <span className="text-xs font-semibold bg-white/60 rounded-full px-2 py-0.5">{cards.length}</span>
                </div>

                {/* Cards column */}
                <div className={`min-h-48 rounded-b-xl border ${STEP_COLORS[step]} p-2 space-y-2`}>
                  {cards.length === 0 && (
                    <div className="flex items-center justify-center h-20 text-xs text-[var(--muted-foreground)]">
                      Kosong
                    </div>
                  )}
                  {cards.map((session) => {
                    const stepIdx = GROOMING_STEPS.indexOf(session.status)
                    const isLast = stepIdx === GROOMING_STEPS.length - 1
                    return (
                      <div
                        key={session.id}
                        className="bg-white rounded-xl border border-[var(--border)] p-3 shadow-xs hover:shadow-sm transition-shadow"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="min-w-0">
                            <div className="font-semibold text-sm truncate">{session.pet?.name}</div>
                            <div className="text-xs text-[var(--muted-foreground)] truncate">{session.pet?.species} · {session.pet?.breed}</div>
                          </div>
                        </div>
                        <div className="text-xs text-[var(--muted-foreground)] mb-2">{session.groomer?.name}</div>
                        <div className="flex items-center gap-1 mb-2">
                          {GROOMING_STEPS.map((s, idx) => (
                            <div
                              key={s}
                              className={`flex-1 h-1 rounded-full ${idx <= stepIdx ? (step === "completed" ? "bg-emerald-500" : "bg-[var(--primary)]") : "bg-[var(--muted)]"}`}
                            />
                          ))}
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold">{formatCurrency(session.price)}</span>
                          {!isLast && (
                            <button
                              onClick={() => advanceStatus(session)}
                              className="flex items-center gap-0.5 text-[10px] font-medium text-[var(--primary)] hover:underline"
                            >
                              Lanjut <ChevronRight className="h-3 w-3" />
                            </button>
                          )}
                          {isLast && <CheckCircle className="h-4 w-4 text-emerald-500" />}
                        </div>
                        {step !== "completed" && (
                          <div className="flex gap-1 mt-2">
                            <button className="flex-1 h-7 rounded border border-dashed border-[var(--border)] text-[10px] text-[var(--muted-foreground)] flex items-center justify-center gap-1 hover:border-[var(--primary)]">
                              <Camera className="h-3 w-3" /> Before
                            </button>
                            <button className="flex-1 h-7 rounded border border-dashed border-[var(--border)] text-[10px] text-[var(--muted-foreground)] flex items-center justify-center gap-1 hover:border-[var(--primary)]">
                              <Camera className="h-3 w-3" /> After
                            </button>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <DataTable
          columns={[
            { key: "pet", header: "Hewan", cell: (row) => <div><div className="font-medium text-sm">{row.pet?.name}</div><div className="text-xs text-[var(--muted-foreground)]">{row.pet?.species} · {row.pet?.breed}</div></div> },
            { key: "groomer", header: "Groomer", cell: (row) => <span className="text-sm">{row.groomer?.name}</span> },
            { key: "status", header: "Status", cell: (row) => <StatusBadge type="grooming" status={row.status} dot /> },
            { key: "price", header: "Harga", cell: (row) => <span className="text-sm font-semibold">{formatCurrency(row.price)}</span> },
            {
              key: "action", header: "", cell: (row) => {
                const idx = GROOMING_STEPS.indexOf(row.status)
                const isLast = idx === GROOMING_STEPS.length - 1
                return !isLast ? (
                  <button
                    onClick={() => {
                      const next = GROOMING_STEPS[idx + 1]
                      setSessions((prev) => prev.map((s) => s.id === row.id ? { ...s, status: next } : s))
                    }}
                    className="flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:underline"
                  >
                    → {STEP_LABELS[GROOMING_STEPS[idx + 1]]}
                  </button>
                ) : <CheckCircle className="h-4 w-4 text-emerald-500" />
              }
            },
          ]}
          data={filtered}
        />
      )}
    </div>
  )
}
