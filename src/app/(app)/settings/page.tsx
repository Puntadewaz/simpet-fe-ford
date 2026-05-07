'use client'

import React, { useState } from "react"
import { Building2, Users, Bell, Shield, ChevronRight, Plus, UserCheck, UserX } from "lucide-react"
import { PageHeader } from "@/components/shared"
import { Button, Card, CardContent, CardHeader, CardTitle, Input, FormField, Textarea, Switch, Tabs, TabsList, TabsTrigger, TabsContent, Dialog } from "@/components/ui"
import { ROLE_LABELS } from "@/lib/constants"
import { toast } from "sonner"
import type { UserRole } from "@/types"

const MOCK_USERS_INIT = [
  { id: "u1", name: "drh. Andi Wijaya", email: "andi@simpet.id", role: "veterinarian" as UserRole, is_active: true },
  { id: "u2", name: "Rina Sari", email: "rina@simpet.id", role: "groomer" as UserRole, is_active: true },
  { id: "u3", name: "Budi Admin", email: "budi@simpet.id", role: "admin" as UserRole, is_active: true },
  { id: "u4", name: "Siti Kasir", email: "siti@simpet.id", role: "cashier" as UserRole, is_active: false },
]
type MockUser = typeof MOCK_USERS_INIT[0]

const ROLE_COLORS: Record<string, string> = {
  admin: "bg-red-100 text-red-700",
  veterinarian: "bg-blue-100 text-blue-700",
  groomer: "bg-purple-100 text-purple-700",
  cashier: "bg-amber-100 text-amber-700",
  receptionist: "bg-emerald-100 text-emerald-700",
  assistant: "bg-teal-100 text-teal-700",
  boarding_staff: "bg-cyan-100 text-cyan-700",
  management: "bg-rose-100 text-rose-700",
}

const ALL_ROLES: UserRole[] = ["veterinarian", "receptionist", "assistant", "groomer", "boarding_staff", "cashier", "admin", "management"]

let userIdCounter = 100

function UserDetailModal({ user, open, onClose, onToggleActive }: {
  user: MockUser
  open: boolean
  onClose: () => void
  onToggleActive: (id: string) => void
}) {
  return (
    <Dialog open={open} onClose={onClose} title={`Detail Pengguna`}>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-full bg-[var(--muted)] flex items-center justify-center font-bold text-xl flex-shrink-0">
            {user.name[0]}
          </div>
          <div>
            <div className="font-semibold text-lg">{user.name}</div>
            <div className="text-sm text-[var(--muted-foreground)]">{user.email}</div>
            <span className={`mt-1 inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${ROLE_COLORS[user.role] || "bg-gray-100 text-gray-700"}`}>
              {ROLE_LABELS[user.role] || user.role}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between p-3 bg-[var(--muted)] rounded-xl">
          <div>
            <div className="font-medium text-sm">Status Akun</div>
            <div className={`text-xs font-semibold mt-0.5 ${user.is_active ? "text-emerald-600" : "text-gray-500"}`}>
              {user.is_active ? "Aktif" : "Non-aktif"}
            </div>
          </div>
          <Button
            size="sm"
            variant={user.is_active ? "outline" : "default"}
            onClick={() => { onToggleActive(user.id); onClose() }}
          >
            {user.is_active ? <><UserX className="h-4 w-4" /> Nonaktifkan</> : <><UserCheck className="h-4 w-4" /> Aktifkan</>}
          </Button>
        </div>

        <div className="flex justify-end pt-2">
          <Button variant="outline" onClick={onClose}>Tutup</Button>
        </div>
      </div>
    </Dialog>
  )
}

function AddUserModal({ open, onClose, onAdd }: {
  open: boolean
  onClose: () => void
  onAdd: (user: MockUser) => void
}) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<UserRole>("receptionist")
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim()) { toast.error("Lengkapi nama dan email"); return }
    setSaving(true)
    await new Promise(r => setTimeout(r, 400))
    setSaving(false)
    onAdd({ id: `u-${userIdCounter++}`, name, email, role, is_active: true })
    setName(""); setEmail(""); setRole("receptionist")
    onClose()
    toast.success("Pengguna berhasil ditambahkan")
  }

  return (
    <Dialog open={open} onClose={onClose} title="Tambah Pengguna">
      <form onSubmit={handleSubmit} className="space-y-3">
        <FormField label="Nama Lengkap" required>
          <Input value={name} onChange={e => setName(e.target.value)} placeholder="cth: drh. Budi Santoso" />
        </FormField>
        <FormField label="Email" required>
          <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="cth: budi@simpet.id" />
        </FormField>
        <FormField label="Role" required>
          <select
            value={role}
            onChange={e => setRole(e.target.value as UserRole)}
            className="flex h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm"
          >
            {ALL_ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
          </select>
        </FormField>
        <FormField label="Password Sementara" required>
          <Input type="password" placeholder="Min. 8 karakter" />
        </FormField>
        <div className="flex gap-2 justify-end pt-2 border-t border-[var(--border)]">
          <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
          <Button type="submit" disabled={saving}>
            <Plus className="h-4 w-4" />
            {saving ? "Menyimpan..." : "Tambah User"}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

export default function SettingsPage() {
  const [notifAppt, setNotifAppt] = useState(true)
  const [notifLowStock, setNotifLowStock] = useState(true)
  const [notifVaccine, setNotifVaccine] = useState(true)
  const [users, setUsers] = useState<MockUser[]>(MOCK_USERS_INIT)
  const [selectedUser, setSelectedUser] = useState<MockUser | null>(null)
  const [addUserOpen, setAddUserOpen] = useState(false)

  const handleToggleActive = (id: string) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, is_active: !u.is_active } : u))
    const user = users.find(u => u.id === id)
    toast.success(`${user?.name} ${user?.is_active ? "dinonaktifkan" : "diaktifkan"}`)
  }

  return (
    <div>
      <PageHeader title="Pengaturan" description="Konfigurasi klinik, pengguna & sistem" />

      {selectedUser && (
        <UserDetailModal
          user={selectedUser}
          open={true}
          onClose={() => setSelectedUser(null)}
          onToggleActive={handleToggleActive}
        />
      )}
      <AddUserModal
        open={addUserOpen}
        onClose={() => setAddUserOpen(false)}
        onAdd={(user) => setUsers(prev => [...prev, user])}
      />

      <Tabs defaultValue="clinic">
        <TabsList className="mb-5">
          <TabsTrigger value="clinic">Profil Klinik</TabsTrigger>
          <TabsTrigger value="users">Pengguna</TabsTrigger>
          <TabsTrigger value="notifications">Notifikasi</TabsTrigger>
          <TabsTrigger value="security">Keamanan</TabsTrigger>
        </TabsList>

        {/* Clinic Profile */}
        <TabsContent value="clinic">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2"><Building2 className="h-4 w-4" />Informasi Klinik</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Nama Klinik">
                  <Input defaultValue="SimPet Clinic Jakarta" />
                </FormField>
                <FormField label="Email">
                  <Input defaultValue="info@simpet.id" type="email" />
                </FormField>
                <FormField label="Telepon">
                  <Input defaultValue="021-5550123" />
                </FormField>
                <FormField label="Website">
                  <Input defaultValue="www.simpet.id" />
                </FormField>
                <FormField label="Alamat" className="md:col-span-2">
                  <Textarea defaultValue="Jl. Sudirman No. 123, Jakarta Pusat, DKI Jakarta 10220" className="min-h-[80px]" />
                </FormField>
                <FormField label="Jam Operasional">
                  <Input defaultValue="08:00 – 20:00 (Senin – Sabtu)" />
                </FormField>
                <FormField label="Mata Uang">
                  <Input defaultValue="IDR (Rp)" readOnly />
                </FormField>
              </div>
              <div className="mt-4 pt-4 border-t border-[var(--border)] flex justify-end">
                <Button size="sm">Simpan Perubahan</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users */}
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm flex items-center gap-2"><Users className="h-4 w-4" />Manajemen Pengguna</CardTitle>
                <Button size="sm" onClick={() => setAddUserOpen(true)}>
                  <Plus className="h-4 w-4" />
                  Tambah User
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {users.map((user) => (
                  <div
                    key={user.id}
                    onClick={() => setSelectedUser(user)}
                    className="flex items-center gap-4 p-3 rounded-xl border border-[var(--border)] hover:bg-[var(--muted)] transition-colors cursor-pointer"
                  >
                    <div className="h-9 w-9 rounded-full bg-[var(--muted)] flex items-center justify-center font-bold text-sm">
                      {user.name[0]}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-sm">{user.name}</div>
                      <div className="text-xs text-[var(--muted-foreground)]">{user.email}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${ROLE_COLORS[user.role] || "bg-gray-100 text-gray-700"}`}>
                      {ROLE_LABELS[user.role] || user.role}
                    </span>
                    <div className={`h-2 w-2 rounded-full ${user.is_active ? "bg-emerald-500" : "bg-gray-300"}`} title={user.is_active ? "Aktif" : "Nonaktif"} />
                    <ChevronRight className="h-4 w-4 text-[var(--muted-foreground)]" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2"><Bell className="h-4 w-4" />Preferensi Notifikasi</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { label: "Pengingat Jadwal", desc: "Notifikasi H-1 dan H sebelum appointment", val: notifAppt, set: setNotifAppt },
                  { label: "Stok Menipis", desc: "Alert ketika stok obat/inventori di bawah minimum", val: notifLowStock, set: setNotifLowStock },
                  { label: "Jadwal Vaksin", desc: "Reminder vaksin yang akan jatuh tempo", val: notifVaccine, set: setNotifVaccine },
                ].map(({ label, desc, val, set }) => (
                  <div key={label} className="flex items-start justify-between gap-3 py-2 border-b border-[var(--border)] last:border-0">
                    <div>
                      <div className="font-medium text-sm">{label}</div>
                      <div className="text-xs text-[var(--muted-foreground)]">{desc}</div>
                    </div>
                    <Switch checked={val} onCheckedChange={set} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2"><Shield className="h-4 w-4" />Keamanan Akun</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <FormField label="Password Saat Ini">
                  <Input type="password" placeholder="••••••••" />
                </FormField>
                <FormField label="Password Baru">
                  <Input type="password" placeholder="Min. 8 karakter" />
                </FormField>
                <FormField label="Konfirmasi Password">
                  <Input type="password" placeholder="Ulangi password baru" />
                </FormField>
                <div className="flex justify-end">
                  <Button size="sm">Ubah Password</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
