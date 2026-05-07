'use client'

import React, { useState } from "react"
import { BarChart2, TrendingUp, Users, Calendar, Download, Star, Hotel, Scissors, Pill } from "lucide-react"
import { PageHeader, StatCard } from "@/components/shared"
import { Button, Card, CardContent, CardHeader, CardTitle, Badge } from "@/components/ui"
import { formatCurrency } from "@/lib/utils"
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts"
import {
  MOCK_REVENUE_DATA as REVENUE_DATA,
  MOCK_VISIT_DATA as VISIT_DATA,
  MOCK_SERVICE_MIX as SERVICE_MIX,
  MOCK_BOARDING_ROOMS,
  MOCK_GROOMING_SESSIONS,
  MOCK_INVOICES,
} from "@/lib/mock-data"

const PERIOD_TABS = ["Minggu Ini", "Bulan Ini", "Kuartal", "Tahun"]

const PIE_COLORS = ["#3b82f6", "#8b5cf6", "#f59e0b", "#10b981", "#94a3b8"]

export default function ReportingPage() {
  const [period, setPeriod] = useState("Bulan Ini")

  const totalRevenue = REVENUE_DATA.reduce((s, d) => s + d.konsultasi + d.grooming + d.boarding + d.farmasi, 0)
  const totalVisits = VISIT_DATA.reduce((s, d) => s + d.kunjungan, 0)
  const avgPerVisit = Math.round(totalRevenue / totalVisits)
  const newPatients = VISIT_DATA.reduce((s, d) => s + d.pasienBaru, 0)
  const occupiedRooms = MOCK_BOARDING_ROOMS.filter(r => r.status === "occupied").length
  const boardingOccupancyPct = Math.round((occupiedRooms / MOCK_BOARDING_ROOMS.length) * 100)
  const groomingCompleted = MOCK_GROOMING_SESSIONS.filter(s => s.status === "completed").length
  const totalInvoices = MOCK_INVOICES.length
  const paidInvoices = MOCK_INVOICES.filter(i => i.status === "paid").length
  const collectionRate = Math.round((paidInvoices / totalInvoices) * 100)

  return (
    <div>
      <PageHeader title="Laporan & Analitik" description="Analisis bisnis & performa klinik">
        <div className="flex gap-1">
          {PERIOD_TABS.map((t) => (
            <button
              key={t}
              onClick={() => setPeriod(t)}
              className={`h-9 px-3 rounded-lg text-xs font-medium transition-colors ${period === t ? "bg-[var(--primary)] text-white" : "border border-[var(--border)] hover:bg-[var(--muted)]"}`}
            >
              {t}
            </button>
          ))}
        </div>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </PageHeader>

      {/* KPI Cards row 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard title="Total Revenue" value={formatCurrency(totalRevenue)} icon={TrendingUp} color="emerald" trend={{ value: 12.5, label: "vs periode lalu" }} />
        <StatCard title="Total Kunjungan" value={totalVisits.toLocaleString("id-ID")} icon={Calendar} color="blue" trend={{ value: 8.2, label: "vs periode lalu" }} />
        <StatCard title="Rata-rata/Kunjungan" value={formatCurrency(avgPerVisit)} icon={BarChart2} color="purple" trend={{ value: 3.8, label: "vs periode lalu" }} />
        <StatCard title="Pasien Baru" value={newPatients} icon={Users} color="amber" trend={{ value: 5.1, label: "vs periode lalu" }} />
      </div>

      {/* KPI Cards row 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <Hotel className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-xs text-[var(--muted-foreground)]">Boarding Occupancy</div>
                <div className="text-xl font-bold">{boardingOccupancyPct}%</div>
              </div>
            </div>
            <div className="mt-2 h-1.5 bg-[var(--muted)] rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${boardingOccupancyPct}%` }} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-violet-100 flex items-center justify-center">
                <Scissors className="h-5 w-5 text-violet-600" />
              </div>
              <div>
                <div className="text-xs text-[var(--muted-foreground)]">Grooming Selesai</div>
                <div className="text-xl font-bold">{groomingCompleted}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                <Pill className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <div className="text-xs text-[var(--muted-foreground)]">Collection Rate</div>
                <div className="text-xl font-bold">{collectionRate}%</div>
              </div>
            </div>
            <div className="mt-2 h-1.5 bg-[var(--muted)] rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${collectionRate}%` }} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <Star className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <div className="text-xs text-[var(--muted-foreground)]">Invoice Terbuka</div>
                <div className="text-xl font-bold">{totalInvoices - paidInvoices}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Trend */}
      <Card className="mb-5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">Revenue per Layanan</CardTitle>
            <Badge variant="secondary">{period}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={REVENUE_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(Number(v) / 1000000).toFixed(0)}jt`} />
              <Tooltip formatter={(v) => formatCurrency(Number(v))} />
              <Legend />
              <Area type="monotone" dataKey="konsultasi" name="Konsultasi" stackId="1" stroke="#3b82f6" fill="#3b82f620" />
              <Area type="monotone" dataKey="grooming" name="Grooming" stackId="1" stroke="#8b5cf6" fill="#8b5cf620" />
              <Area type="monotone" dataKey="boarding" name="Boarding" stackId="1" stroke="#f59e0b" fill="#f59e0b20" />
              <Area type="monotone" dataKey="farmasi" name="Farmasi" stackId="1" stroke="#10b981" fill="#10b98120" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        {/* Visit Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Tren Kunjungan</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={VISIT_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="kunjungan" name="Total Kunjungan" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pasienBaru" name="Pasien Baru" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Service Mix Pie */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Komposisi Layanan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <ResponsiveContainer width={160} height={160}>
                <PieChart>
                  <Pie
                    data={SERVICE_MIX}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={70}
                    innerRadius={40}
                  >
                    {SERVICE_MIX.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => `${v}%`} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {SERVICE_MIX.map((svc, idx) => (
                  <div key={svc.name}>
                    <div className="flex items-center justify-between text-sm mb-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full inline-block" style={{ background: PIE_COLORS[idx] }} />
                        <span>{svc.name}</span>
                      </div>
                      <span className="font-semibold">{svc.value}%</span>
                    </div>
                    <div className="h-1.5 bg-[var(--muted)] rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${svc.value}%`, background: PIE_COLORS[idx] }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

