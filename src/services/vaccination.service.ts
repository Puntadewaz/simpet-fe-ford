import { apiClient } from "@/lib/api-client";
import type { Vaccination, PaginatedResponse, TableParams } from "@/types";

export const vaccinationService = {
  list: (params?: TableParams & { status?: string; pet_id?: string }) =>
    apiClient.get<PaginatedResponse<Vaccination>>("/vaccinations", { params }).then((r) => r.data),

  get: (id: string) =>
    apiClient.get<{ data: Vaccination }>(`/vaccinations/${id}`).then((r) => r.data.data),

  create: (data: Partial<Vaccination>) =>
    apiClient.post<{ data: Vaccination }>("/vaccinations", data).then((r) => r.data.data),

  update: (id: string, data: Partial<Vaccination>) =>
    apiClient.put<{ data: Vaccination }>(`/vaccinations/${id}`, data).then((r) => r.data.data),

  markDone: (id: string, administered_at?: string) =>
    apiClient.patch<{ data: Vaccination }>(`/vaccinations/${id}/done`, { administered_at }).then((r) => r.data.data),

  delete: (id: string) =>
    apiClient.delete(`/vaccinations/${id}`).then((r) => r.data),

  upcoming: () =>
    apiClient.get<PaginatedResponse<Vaccination>>("/vaccinations/upcoming").then((r) => r.data),

  overdue: () =>
    apiClient.get<PaginatedResponse<Vaccination>>("/vaccinations/overdue").then((r) => r.data),
};
