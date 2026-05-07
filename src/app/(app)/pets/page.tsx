'use client'

import React, { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Plus, Search, PawPrint, Filter, ChevronRight } from "lucide-react"
import { petService } from "@/services/pet.service"
import { PageHeader, SearchInput, EmptyState, ErrorState, Pagination } from "@/components/shared"
import { Button, Select } from "@/components/ui"
import { PetCard } from "@/components/PetCard"
import { SPECIES_LIST } from "@/lib/constants"
import type { Pet } from "@/types"
import { useRouter } from "next/navigation"
import { MOCK_PETS } from "@/lib/mock-data"

export default function PetsPage() {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [species, setSpecies] = useState("")
  const [page, setPage] = useState(1)
  const [view, setView] = useState<"grid" | "list">("grid")

  const { data, isLoading } = useQuery({
    queryKey: ["pets", { search, species, page }],
    queryFn: () => Promise.resolve({ data: MOCK_PETS, total: MOCK_PETS.length, page: 1, per_page: 18, last_page: 1 }),
    initialData: { data: MOCK_PETS, total: MOCK_PETS.length, page: 1, per_page: 18, last_page: 1 },
    staleTime: Infinity,
  })

  const filtered = (data?.data ?? []).filter((pet) => {
    if (species && pet.species !== species) return false
    if (search) {
      const q = search.toLowerCase()
      return (
        pet.name.toLowerCase().includes(q) ||
        pet.breed.toLowerCase().includes(q) ||
        pet.owner?.name?.toLowerCase().includes(q) || false
      )
    }
    return true
  })

  return (
    <div>
      <PageHeader title="Hewan Peliharaan" description="Manajemen profil dan rekam medis hewan">
        <Button size="sm" onClick={() => router.push("/pets/new")}>
          <Plus className="h-4 w-4" />
          Tambah Hewan
        </Button>
      </PageHeader>

      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari hewan, ras, pemilik..."
          className="max-w-xs"
        />
        <select
          value={species}
          onChange={(e) => setSpecies(e.target.value)}
          className="h-9 rounded-lg border border-[var(--border)] bg-white px-3 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
        >
          <option value="">Semua Spesies</option>
          {SPECIES_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <div className="ml-auto flex gap-1">
          <button
            onClick={() => setView("grid")}
            className={`h-9 w-9 rounded-lg border flex items-center justify-center text-sm transition-colors ${view === "grid" ? "bg-[var(--primary)] text-white border-[var(--primary)]" : "border-[var(--border)] hover:bg-[var(--muted)]"}`}
          >⊞</button>
          <button
            onClick={() => setView("list")}
            className={`h-9 w-9 rounded-lg border flex items-center justify-center text-sm transition-colors ${view === "list" ? "bg-[var(--primary)] text-white border-[var(--primary)]" : "border-[var(--border)] hover:bg-[var(--muted)]"}`}
          >☰</button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-32 rounded-xl bg-[var(--muted)] animate-pulse" />
          ))}
        </div>
      ) : !filtered.length ? (
        <EmptyState icon={PawPrint} title="Belum ada hewan" description="Tambahkan hewan peliharaan untuk memulai" />
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((pet) => (
            <PetCard key={pet.id} pet={pet} href={`/pets/${pet.id}`} />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((pet) => (
            <PetCard key={pet.id} pet={pet} href={`/pets/${pet.id}`} compact />
          ))}
        </div>
      )}

      <Pagination page={page} total={data?.total ?? 0} perPage={18} onPage={setPage} />
    </div>
  )
}
