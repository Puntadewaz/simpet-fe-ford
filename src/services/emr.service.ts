import { apiClient } from "@/lib/api-client";
import type { EMR, PaginatedResponse, TableParams } from "@/types";

export const emrService = {
  list: (params: TableParams & { pet_id?: string }) =>
    apiClient.get<PaginatedResponse<EMR>>("/emr", { params }).then((r) => r.data),

  get: (id: string) =>
    apiClient.get<{ data: EMR }>(`/emr/${id}`).then((r) => r.data.data),

  create: (data: Partial<EMR>) =>
    apiClient.post<{ data: EMR }>("/emr", data).then((r) => r.data.data),

  update: (id: string, data: Partial<EMR>) =>
    apiClient.put<{ data: EMR }>(`/emr/${id}`, data).then((r) => r.data.data),

  finalize: (id: string) =>
    apiClient.patch<{ data: EMR }>(`/emr/${id}/finalize`).then((r) => r.data.data),

  petHistory: (petId: string) =>
    apiClient.get<PaginatedResponse<EMR>>(`/pets/${petId}/emr`).then((r) => r.data),
};
