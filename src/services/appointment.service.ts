import { apiClient } from "@/lib/api-client";
import type { Appointment, PaginatedResponse, TableParams } from "@/types";

export const appointmentService = {
  list: (params: TableParams & { date?: string; status?: string; type?: string }) =>
    apiClient.get<PaginatedResponse<Appointment>>("/appointments", { params }).then((r) => r.data),

  get: (id: string) =>
    apiClient.get<{ data: Appointment }>(`/appointments/${id}`).then((r) => r.data.data),

  create: (data: Partial<Appointment>) =>
    apiClient.post<{ data: Appointment }>("/appointments", data).then((r) => r.data.data),

  update: (id: string, data: Partial<Appointment>) =>
    apiClient.put<{ data: Appointment }>(`/appointments/${id}`, data).then((r) => r.data.data),

  updateStatus: (id: string, status: Appointment["status"]) =>
    apiClient.patch<{ data: Appointment }>(`/appointments/${id}/status`, { status }).then((r) => r.data.data),

  delete: (id: string) =>
    apiClient.delete(`/appointments/${id}`).then((r) => r.data),

  today: () =>
    apiClient.get<PaginatedResponse<Appointment>>("/appointments/today").then((r) => r.data),
};
