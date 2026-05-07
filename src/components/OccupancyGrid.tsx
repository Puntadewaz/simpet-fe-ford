'use client'

import React from "react"
import { cn } from "@/lib/utils"
import type { BoardingRoom } from "@/types"
import { ROOM_STATUS_CONFIG } from "@/lib/constants"
import { PawPrint } from "lucide-react"

interface OccupancyGridProps {
  rooms: BoardingRoom[]
  onRoomClick?: (room: BoardingRoom) => void
}

export function OccupancyGrid({ rooms, onRoomClick }: OccupancyGridProps) {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2">
      {rooms.map((room) => {
        const cfg = ROOM_STATUS_CONFIG[room.status]
        return (
          <button
            key={room.id}
            onClick={() => onRoomClick?.(room)}
            className={cn(
              "relative rounded-xl border-2 p-3 text-left transition-all hover:scale-105 active:scale-95",
              cfg.bg,
              `border-${cfg.dot.replace("bg-", "")}`
            )}
          >
            <div className={cn("flex items-center justify-between mb-1.5")}>
              <span className="text-xs font-bold text-gray-700">{room.name}</span>
              <span className={cn("h-2 w-2 rounded-full", cfg.dot)} />
            </div>
            <div className="text-xs text-gray-500">{room.type}</div>
            {room.current_pet && (
              <div className="mt-1.5 flex items-center gap-1 text-xs font-medium text-gray-700">
                <PawPrint className="h-3 w-3" />
                <span className="truncate">{room.current_pet.name}</span>
              </div>
            )}
          </button>
        )
      })}
    </div>
  )
}
