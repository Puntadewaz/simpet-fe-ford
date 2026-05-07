'use client'

import React from "react"
import Link from "next/link"
import { PawPrint, Calendar, Weight, AlertTriangle } from "lucide-react"
import type { Pet } from "@/types"
import { cn, calculateAge, formatDate } from "@/lib/utils"
import { Badge, Avatar } from "@/components/ui"
import { initials } from "@/lib/utils"

interface PetCardProps {
  pet: Pet
  href?: string
  compact?: boolean
  onClick?: () => void
}

export function PetCard({ pet, href, compact = false, onClick }: PetCardProps) {
  const card = (
    <div
      className={cn(
        "bg-white rounded-xl border border-[var(--border)] hover:border-[var(--primary)] hover:shadow-md transition-all cursor-pointer",
        compact ? "p-3" : "p-4"
      )}
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        <Avatar
          src={pet.avatar}
          fallback={pet.name[0].toUpperCase()}
          size={compact ? "md" : "lg"}
          className="bg-orange-100 text-orange-700"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm truncate">{pet.name}</span>
            {pet.gender && (
              <span className={cn("text-xs px-1.5 py-0.5 rounded-full", pet.gender === "male" ? "bg-blue-100 text-blue-700" : "bg-pink-100 text-pink-700")}>
                {pet.gender === "male" ? "♂" : "♀"}
              </span>
            )}
          </div>
          <div className="text-xs text-[var(--muted-foreground)] mt-0.5">
            {pet.species} · {pet.breed}
          </div>
          {!compact && (
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              {pet.date_of_birth && (
                <span className="flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
                  <Calendar className="h-3 w-3" />
                  {calculateAge(pet.date_of_birth)}
                </span>
              )}
              {pet.weight_kg && (
                <span className="flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
                  <Weight className="h-3 w-3" />
                  {pet.weight_kg} kg
                </span>
              )}
            </div>
          )}
          {!compact && (pet.allergies || pet.chronic_diseases) && (
            <div className="mt-2 flex items-center gap-1">
              <AlertTriangle className="h-3 w-3 text-amber-500" />
              <span className="text-xs text-amber-700 truncate">
                {[pet.allergies, pet.chronic_diseases].filter(Boolean).join(", ")}
              </span>
            </div>
          )}
        </div>
      </div>
      {!compact && pet.sterilization_status !== "intact" && (
        <div className="mt-2">
          <Badge variant="info" className="text-xs">
            {pet.sterilization_status === "neutered" ? "Neutered" : "Spayed"}
          </Badge>
        </div>
      )}
    </div>
  )

  if (href) return <Link href={href}>{card}</Link>
  return card
}
