'use client'

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { ArrowLeft, Hotel, Plus, Minus } from "lucide-react"
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Textarea, Select, FormField } from "@/components/ui"
import { MOCK_PETS, MOCK_BOARDING_ROOMS } from "@/lib/mock-data"
import { formatCurrency } from "@/lib/utils"

const schema = z.object({
  pet_id: z.string().min(1, "Pilih hewan"),
  room_id: z.string().min(1, "Pilih kamar"),
  check_in: z.string().min(1, "Tanggal check-in wajib diisi"),
  check_out: z.string().min(1, "Tanggal check-out wajib diisi"),
  food: z.string().optional(),
  food_times: z.string().optional(),
  medications: z.string().optional(),
  notes: z.string().optional(),
})
type FormData = z.infer<typeof schema>

export default function NewBoardingPage() {
  const router = useRouter()

  const { register, watch, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      check_in: new Date().toISOString().slice(0, 10),
      check_out: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
    },
  })

  const availableRooms = MOCK_BOARDING_ROOMS.filter(r => r.status === "available")
  const selectedRoom = MOCK_BOARDING_ROOMS.find(r => r.id === watch("room_id"))
  const checkIn = watch("check_in")
  const checkOut = watch("check_out")

  const nights = checkIn && checkOut
    ? Math.max(0, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000))
    : 0
  const totalPrice = (selectedRoom?.price_per_night ?? 0) * nights

  const onSubmit = async (_data: FormData) => {
    await new Promise((r) => setTimeout(r, 400))
    toast.success("Reservasi boarding berhasil dibuat")
    router.push("/boarding")
  }

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] mb-5"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </button>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Hotel className="h-5 w-5 text-[var(--primary)]" />
            Reservasi Boarding Baru
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormField label="Hewan" required error={errors.pet_id?.message}>
              <Select {...register("pet_id")}>
                <option value="">-- Pilih Hewan --</option>
                {MOCK_PETS.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.species} Â· {p.breed})</option>
                ))}
              </Select>
            </FormField>

            {/* Room selection */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Kamar <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 gap-2">
                {availableRooms.map((room) => {
                  const selected = watch("room_id") === room.id
                  return (
                    <label
                      key={room.id}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors ${
                        selected ? "border-[var(--primary)] bg-blue-50" : "border-[var(--border)] hover:border-[var(--primary)]/50"
                      }`}
                    >
                      <input type="radio" {...register("room_id")} value={room.id} className="sr-only" />
                      <div className="flex-1">
                        <div className="font-medium text-sm">{room.name}</div>
                        <div className="text-xs text-[var(--muted-foreground)]">Tipe: {room.type} Â· Kapasitas: {room.capacity}</div>
                      </div>
                      <div className="font-bold text-sm">{formatCurrency(room.price_per_night)}/malam</div>
                    </label>
                  )
                })}
                {availableRooms.length === 0 && (
                  <p className="text-sm text-[var(--muted-foreground)] p-3 bg-[var(--muted)] rounded-xl">
                    Tidak ada kamar tersedia saat ini
                  </p>
                )}
              </div>
              {errors.room_id && <p className="text-xs text-red-500 mt-1">{errors.room_id.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Check-in" required error={errors.check_in?.message}>
                <Input {...register("check_in")} type="date" />
              </FormField>
              <FormField label="Check-out" required error={errors.check_out?.message}>
                <Input {...register("check_out")} type="date" />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Jenis Makanan" error={errors.food?.message}>
                <Input {...register("food")} placeholder="cth: Royal Canin Indoor" />
              </FormField>
              <FormField label="Jadwal Makan" error={errors.food_times?.message}>
                <Input {...register("food_times")} placeholder="cth: 08:00, 18:00" />
              </FormField>
            </div>

            <FormField label="Obat / Perawatan Khusus" error={errors.medications?.message}>
              <Textarea {...register("medications")} rows={2} placeholder="Nama obat, dosis, jadwal pemberian..." />
            </FormField>

            <FormField label="Catatan Khusus" error={errors.notes?.message}>
              <Textarea {...register("notes")} rows={2} placeholder="Perilaku, kondisi khusus, instruksi..." />
            </FormField>

            {/* Price summary */}
            {selectedRoom && nights > 0 && (
              <div className="p-3 bg-[var(--muted)] rounded-xl text-sm space-y-1">
                <div className="flex justify-between text-[var(--muted-foreground)]">
                  <span>{selectedRoom.name}</span>
                  <span>{formatCurrency(selectedRoom.price_per_night)}/malam</span>
                </div>
                <div className="flex justify-between text-[var(--muted-foreground)]">
                  <span>Durasi</span>
                  <span>{nights} malam</span>
                </div>
                <div className="flex justify-between font-bold pt-1 border-t border-[var(--border)]">
                  <span>Total Estimasi</span>
                  <span>{formatCurrency(totalPrice)}</span>
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-2 justify-end border-t border-[var(--border)]">
              <Button type="button" variant="outline" onClick={() => router.back()}>Batal</Button>
              <Button type="submit" disabled={isSubmitting}>
                <Hotel className="h-4 w-4" />
                {isSubmitting ? "Menyimpan..." : "Buat Reservasi"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

