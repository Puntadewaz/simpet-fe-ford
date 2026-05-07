'use client'

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, Hotel, LogIn, LogOut, X } from "lucide-react"
import { PageHeader, StatCard } from "@/components/shared"
import { Button, Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui"
import { OccupancyGrid } from "@/components/OccupancyGrid"
import { StatusBadge } from "@/components/StatusBadge"
import { formatDate, formatCurrency } from "@/lib/utils"
import { toast } from "sonner"
import type { BoardingRoom, BoardingReservation } from "@/types"
import { MOCK_BOARDING_ROOMS as MOCK_ROOMS, MOCK_BOARDING_RESERVATIONS } from "@/lib/mock-data"

const occupied = MOCK_ROOMS.filter(r => r.status === "occupied").length
const total = MOCK_ROOMS.length
const occupancyPct = Math.round((occupied / total) * 100)

export default function BoardingPage() {
  const router = useRouter()
  const [selectedRoom, setSelectedRoom] = useState<BoardingRoom | null>(null)
  const [checkins, setCheckins] = useState<BoardingReservation[]>(MOCK_BOARDING_RESERVATIONS)

  const activeCheckins = checkins.filter(r => r.status === "checked_in" || r.status === "confirmed")

  const handleCheckIn = (res: BoardingReservation) => {
    setCheckins(prev => prev.map(r => r.id === res.id ? { ...r, status: "checked_in", actual_check_in: new Date().toISOString() } : r))
    toast.success(`${res.pet?.name} berhasil check-in ke ${res.room?.name}`)
  }

  const handleCheckOut = (res: BoardingReservation) => {
    setCheckins(prev => prev.map(r => r.id === res.id ? { ...r, status: "checked_out", actual_check_out: new Date().toISOString() } : r))
    toast.success(`${res.pet?.name} berhasil check-out`)
  }

  return (
    <div>
      <PageHeader title="Pet Hotel & Boarding" description={`${occupied}/${total} kamar terisi Â· ${occupancyPct}% occupancy`}>
        <Button size="sm" onClick={() => router.push("/boarding/new")}>
          <Plus className="h-4 w-4" />
          Reservasi Baru
        </Button>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Terisi" value={MOCK_ROOMS.filter(r => r.status === "occupied").length} icon={Hotel} color="red" />
        <StatCard title="Tersedia" value={MOCK_ROOMS.filter(r => r.status === "available").length} icon={Hotel} color="emerald" />
        <StatCard title="Dibersihkan" value={MOCK_ROOMS.filter(r => r.status === "cleaning").length} icon={Hotel} color="amber" />
        <StatCard title="Dipesan" value={MOCK_ROOMS.filter(r => r.status === "reserved").length} icon={Hotel} color="purple" />
      </div>

      {/* Room map + selected room panel */}
      <div className="flex gap-5 items-start mb-6">
        <Card className="flex-1">
          <CardHeader>
            <CardTitle className="text-sm">Peta Kamar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 mb-4 text-xs flex-wrap">
              {([
                { status: "available", label: "Tersedia", dot: "bg-emerald-500" },
                { status: "occupied", label: "Terisi", dot: "bg-red-500" },
                { status: "cleaning", label: "Dibersihkan", dot: "bg-amber-500" },
                { status: "reserved", label: "Dipesan", dot: "bg-purple-500" },
              ] as const).map((l) => (
                <div key={l.status} className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                  <span className={`h-2.5 w-2.5 rounded-full ${l.dot}`} />
                  {l.label}
                </div>
              ))}
            </div>
            <OccupancyGrid rooms={MOCK_ROOMS} onRoomClick={setSelectedRoom} />
          </CardContent>
        </Card>

        {/* Room detail panel */}
        {selectedRoom && (
          <Card className="w-64 flex-shrink-0 border-[var(--primary)]">
            <CardHeader className="pb-2 flex-row items-center justify-between">
              <CardTitle className="text-sm">{selectedRoom.name}</CardTitle>
              <button onClick={() => setSelectedRoom(null)} className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
                <X className="h-4 w-4" />
              </button>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Tipe</span>
                <span className="font-medium capitalize">{selectedRoom.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Kapasitas</span>
                <span className="font-medium">{selectedRoom.capacity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Harga/malam</span>
                <span className="font-medium">{formatCurrency(selectedRoom.price_per_night)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--muted-foreground)]">Status</span>
                <StatusBadge type="room" status={selectedRoom.status} dot />
              </div>
              {selectedRoom.current_pet && (
                <div className="p-2 bg-[var(--muted)] rounded-lg">
                  <div className="text-xs text-[var(--muted-foreground)] mb-1">Penghuni saat ini</div>
                  <div className="font-semibold">{selectedRoom.current_pet.name}</div>
                  <div className="text-xs text-[var(--muted-foreground)]">{selectedRoom.current_pet.species}</div>
                </div>
              )}
              {selectedRoom.status === "available" && (
                <Button size="sm" className="w-full" onClick={() => router.push("/boarding/new")}>
                  <Plus className="h-3.5 w-3.5" />
                  Reservasi Kamar Ini
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Active Check-ins */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">Tamu Aktif ({activeCheckins.length})</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {activeCheckins.map((res) => {
              const nights = Math.ceil((new Date(res.check_out).getTime() - new Date(res.check_in).getTime()) / 86400000)
              const stayed = Math.max(0, Math.ceil((Date.now() - new Date(res.check_in).getTime()) / 86400000))
              return (
                <div key={res.id} className="flex items-center gap-4 p-3 bg-[var(--muted)] rounded-xl">
                  <div className="h-10 w-10 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {res.room?.name}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm">{res.pet?.name}</div>
                    <div className="text-xs text-[var(--muted-foreground)]">{res.pet?.owner?.name} Â· {res.room?.type}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-[var(--muted-foreground)]">Check-out</div>
                    <div className="text-sm font-medium">{formatDate(res.check_out, "dd/MM")}</div>
                    <div className="text-xs text-[var(--muted-foreground)]">{Math.max(0, nights - stayed)} hari lagi</div>
                  </div>
                  <div className="text-right mr-2">
                    <div className="text-xs text-[var(--muted-foreground)]">Total</div>
                    <div className="text-sm font-semibold">{formatCurrency(res.total_price)}</div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {res.status === "confirmed" && (
                      <Button size="sm" variant="outline" onClick={() => handleCheckIn(res)}>
                        <LogIn className="h-3.5 w-3.5" />
                        Check-in
                      </Button>
                    )}
                    {res.status === "checked_in" && (
                      <Button size="sm" variant="outline" onClick={() => handleCheckOut(res)}>
                        <LogOut className="h-3.5 w-3.5" />
                        Check-out
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

