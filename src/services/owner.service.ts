import { apiClient } from "@/lib/api-client";
import type { Owner, PaginatedResponse, TableParams } from "@/types";

export const ownerService = {
  list: (params: TableParams) =>
    apiClient.get<PaginatedResponse<Owner>>("/owners", { params }).then((r) => r.data),

  get: (id: string) =>
    apiClient.get<{ data: Owner }>(`/owners/${id}`).then((r) => r.data.data),

  create: (data: Partial<Owner>) =>
    apiClient.post<{ data: Owner }>("/owners", data).then((r) => r.data.data),

  update: (id: string, data: Partial<Owner>) =>
    apiClient.put<{ data: Owner }>(`/owners/${id}`, data).then((r) => r.data.data),

  delete: (id: string) =>
    apiClient.delete(`/owners/${id}`).then((r) => r.data),

  search: (q: string) =>
    apiClient.get<PaginatedResponse<Owner>>("/owners/search", { params: { q } }).then((r) => r.data),
};
