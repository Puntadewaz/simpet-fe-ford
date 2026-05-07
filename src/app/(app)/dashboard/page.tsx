'use client'

import React from "react"
import { useQuery } from "@tanstack/react-query"
import {
  TrendingUp, Users, CalendarDays, Scissors, Hotel,
  Syringe, PawPrint, Receipt, AlertTriangle,
} from "lucide-react"
import { dashboardService } from "@/services/dashboard.service"
import { StatCard, PageHeader, ErrorState } from "@/components/shared"
import { formatCurrency, formatDate } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle, Skeleton } from "@/components/ui"
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar,
} from "recharts"
import { MOCK_DASHBOARD_METRICS } from "@/lib/mock-data"

export default function DashboardPage() {
  const { data: metrics, isLoading, error, refetch } = useQuery({
    queryKey: ["dashboard-metrics"],
    queryFn: () => Promise.resolve(MOCK_DASHBOARD_METRICS),
    initialData: MOCK_DASHBOARD_METRICS,
    staleTime: Infinity,
  })

  const m = metrics ?? MOCK_DASHBOARD_METRICS

  return (
    <div>
      <PageHeader title="Dashboard" description="Ringkasan operasional harian">
        <span className="text-sm text-[var(--muted-foreground)]">{formatDate(new Date())}</span>
      </PageHeader>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Pendapatan Hari Ini"
          value={formatCurrency(m.revenue_today)}
          sub={formatCurrency(m.revenue_month) + " bulan ini"}
          icon={TrendingUp}
          color="blue"
          loading={isLoading}
          trend={{ value: 12, label: "vs kemarin" }}
        />
        <StatCard
          title="Appointment Hari Ini"
          value={m.appointments_today}
          sub={`${m.appointments_pending} pending`}
          icon={CalendarDays}
          color="purple"
          loading={isLoading}
        />
        <StatCard
          title="Pasien Aktif"
          value={m.active_patients}
          sub={`+${m.new_owners_month} pemilik baru bulan ini`}
          icon={PawPrint}
          color="emerald"
          loading={isLoading}
        />
        <StatCard
          title="Vaksin Jatuh Tempo"
          value={m.vaccine_due_count}
          sub="Perlu tindakan segera"
          icon={Syringe}
          color="amber"
          loading={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Grooming (Bulan)"
          value={formatCurrency(m.grooming_revenue_month)}
          icon={Scissors}
          color="cyan"
          loading={isLoading}
        />
        <StatCard
          title="Boarding Occupancy"
          value={`${m.boarding_occupancy_pct}%`}
          sub="Tingkat hunian"
          icon={Hotel}
          color="purple"
          loading={isLoading}
        />
        <StatCard
          title="Pemilik Baru"
          value={m.new_owners_month}
          sub="Bulan ini"
          icon={Users}
          color="blue"
          loading={isLoading}
        />
        <StatCard
          title="Vaksin Due Count"
          value={m.vaccine_due_count}
          sub="Menunggu tindakan"
          icon={AlertTriangle}
          color="red"
          loading={isLoading}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Tren Pendapatan (7 Hari)</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-48 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={m.revenue_trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tickFormatter={(v) => formatDate(v, "dd/MM")} tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={(v) => `${(v / 1_000_000).toFixed(1)}jt`} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => formatCurrency(Number(v))} labelFormatter={(v) => formatDate(v)} />
                  <Area type="monotone" dataKey="amount" stroke="#2563eb" fill="#eff6ff" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Tren Appointment (7 Hari)</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-48 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={m.appointment_trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tickFormatter={(v) => formatDate(v, "dd/MM")} tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip labelFormatter={(v) => formatDate(v)} />
                  <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Services */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Top Layanan Bulan Ini</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}</div>
          ) : (
            <div className="space-y-3">
              {m.top_services.map((s, i) => (
                <div key={s.name} className="flex items-center gap-3">
                  <div className="h-6 w-6 rounded-full bg-blue-50 text-blue-600 text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{s.name}</span>
                      <span className="text-[var(--muted-foreground)]">{s.count}x Â· {formatCurrency(s.revenue)}</span>
                    </div>
                    <div className="h-1.5 bg-[var(--muted)] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[var(--primary)] rounded-full"
                        style={{ width: `${(s.count / m.top_services[0].count) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

