import { apiClient } from "@/lib/api-client";
import type { Pet, PaginatedResponse, TableParams, WeightRecord } from "@/types";

export const petService = {
  list: (params: TableParams & { owner_id?: string }) =>
    apiClient.get<PaginatedResponse<Pet>>("/pets", { params }).then((r) => r.data),

  get: (id: string) =>
    apiClient.get<{ data: Pet }>(`/pets/${id}`).then((r) => r.data.data),

  create: (data: Partial<Pet>) =>
    apiClient.post<{ data: Pet }>("/pets", data).then((r) => r.data.data),

  update: (id: string, data: Partial<Pet>) =>
    apiClient.put<{ data: Pet }>(`/pets/${id}`, data).then((r) => r.data.data),

  delete: (id: string) =>
    apiClient.delete(`/pets/${id}`).then((r) => r.data),

  addWeight: (petId: string, data: Partial<WeightRecord>) =>
    apiClient.post<{ data: WeightRecord }>(`/pets/${petId}/weights`, data).then((r) => r.data.data),
};
