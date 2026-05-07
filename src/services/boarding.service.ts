import { apiClient } from "@/lib/api-client";
import type { BoardingRoom, BoardingReservation, BoardingDailyNote, PaginatedResponse, TableParams } from "@/types";

export const boardingService = {
  // Rooms
  listRooms: (params?: { status?: string; type?: string }) =>
    apiClient.get<PaginatedResponse<BoardingRoom>>("/boarding/rooms", { params }).then((r) => r.data),

  getRoom: (id: string) =>
    apiClient.get<{ data: BoardingRoom }>(`/boarding/rooms/${id}`).then((r) => r.data.data),

  updateRoomStatus: (id: string, status: BoardingRoom["status"]) =>
    apiClient.patch<{ data: BoardingRoom }>(`/boarding/rooms/${id}/status`, { status }).then((r) => r.data.data),

  // Reservations
  listReservations: (params?: TableParams & { status?: string; check_in?: string }) =>
    apiClient.get<PaginatedResponse<BoardingReservation>>("/boarding/reservations", { params }).then((r) => r.data),

  getReservation: (id: string) =>
    apiClient.get<{ data: BoardingReservation }>(`/boarding/reservations/${id}`).then((r) => r.data.data),

  createReservation: (data: Partial<BoardingReservation>) =>
    apiClient.post<{ data: BoardingReservation }>("/boarding/reservations", data).then((r) => r.data.data),

  checkIn: (id: string) =>
    apiClient.patch<{ data: BoardingReservation }>(`/boarding/reservations/${id}/check-in`).then((r) => r.data.data),

  checkOut: (id: string) =>
    apiClient.patch<{ data: BoardingReservation }>(`/boarding/reservations/${id}/check-out`).then((r) => r.data.data),

  addDailyNote: (id: string, note: Omit<BoardingDailyNote, "id">) =>
    apiClient.post<{ data: BoardingDailyNote }>(`/boarding/reservations/${id}/notes`, note).then((r) => r.data.data),

  activeOccupancy: () =>
    apiClient.get<{ data: BoardingRoom[] }>("/boarding/rooms/occupancy").then((r) => r.data.data),
};
