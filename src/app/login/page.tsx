'use client'

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { PawPrint, Eye, EyeOff, Loader2 } from "lucide-react"
import { useAuthStore } from "@/stores/auth.store"
import { Button, Input, FormField, Alert } from "@/components/ui"
import { apiClient } from "@/lib/api-client"
import { toast } from "sonner"

export default function LoginPage() {
  const router = useRouter()
  const { setUser, setToken } = useAuthStore()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)

    // Demo credentials bypass
    if (email === "demo@simpet.id" && password === "demo123") {
      const mockUser = { id: "u1", name: "drh. Andi Wijaya", email, role: "veterinarian" as const }
      setUser(mockUser)
      setToken("mock-token")
      toast.success("Login berhasil!")
      router.push("/dashboard")
      setLoading(false)
      return
    }

    try {
      const res = await apiClient.post("/auth/login", { email, password })
      setUser(res.data.user)
      setToken(res.data.access_token)
      localStorage.setItem("access_token", res.data.access_token)
      toast.success("Login berhasil!")
      router.push("/dashboard")
    } catch {
      setError("Email atau password salah. Coba demo@simpet.id / demo123")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="h-14 w-14 rounded-2xl bg-[var(--primary)] flex items-center justify-center mb-3 shadow-lg">
            <PawPrint className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--foreground)]">SimPet</h1>
          <p className="text-sm text-[var(--muted-foreground)]">Pet Care Ecosystem</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-1">Selamat Datang</h2>
          <p className="text-sm text-[var(--muted-foreground)] mb-5">Masuk ke akun SimPet Anda</p>

          {error && (
            <Alert variant="destructive" className="mb-4">
              {error}
            </Alert>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <FormField label="Email">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@klinik.id"
                autoComplete="email"
                required
              />
            </FormField>

            <FormField label="Password">
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password Anda"
                  autoComplete="current-password"
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </FormField>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Masuk"}
            </Button>
          </form>

          <div className="mt-4 pt-4 border-t border-[var(--border)]">
            <p className="text-xs text-[var(--muted-foreground)] text-center">
              Demo: <span className="font-mono">demo@simpet.id</span> / <span className="font-mono">demo123</span>
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-[var(--muted-foreground)] mt-5">
          © 2025 SimPet – All rights reserved
        </p>
      </div>
    </div>
  )
}
