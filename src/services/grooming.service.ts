import { apiClient } from "@/lib/api-client";
import type { GroomingSession, GroomingPackage, PaginatedResponse, TableParams } from "@/types";

export const groomingService = {
  listSessions: (params?: TableParams & { status?: string; groomer_id?: string; date?: string }) =>
    apiClient.get<PaginatedResponse<GroomingSession>>("/grooming/sessions", { params }).then((r) => r.data),

  getSession: (id: string) =>
    apiClient.get<{ data: GroomingSession }>(`/grooming/sessions/${id}`).then((r) => r.data.data),

  createSession: (data: Partial<GroomingSession>) =>
    apiClient.post<{ data: GroomingSession }>("/grooming/sessions", data).then((r) => r.data.data),

  updateStatus: (id: string, status: GroomingSession["status"]) =>
    apiClient.patch<{ data: GroomingSession }>(`/grooming/sessions/${id}/status`, { status }).then((r) => r.data.data),

  uploadPhoto: (id: string, type: "before" | "after", file: FormData) =>
    apiClient.post<{ data: GroomingSession }>(`/grooming/sessions/${id}/photos/${type}`, file, {
      headers: { "Content-Type": "multipart/form-data" },
    }).then((r) => r.data.data),

  // Packages
  listPackages: () =>
    apiClient.get<PaginatedResponse<GroomingPackage>>("/grooming/packages").then((r) => r.data),

  createPackage: (data: Partial<GroomingPackage>) =>
    apiClient.post<{ data: GroomingPackage }>("/grooming/packages", data).then((r) => r.data.data),
};
