import { apiClient } from "@/lib/api-client";
import type { Drug, Prescription, PaginatedResponse, TableParams } from "@/types";

export const pharmacyService = {
  // Drugs
  listDrugs: (params?: TableParams & { category?: string; low_stock?: boolean }) =>
    apiClient.get<PaginatedResponse<Drug>>("/drugs", { params }).then((r) => r.data),

  getDrug: (id: string) =>
    apiClient.get<{ data: Drug }>(`/drugs/${id}`).then((r) => r.data.data),

  createDrug: (data: Partial<Drug>) =>
    apiClient.post<{ data: Drug }>("/drugs", data).then((r) => r.data.data),

  updateDrug: (id: string, data: Partial<Drug>) =>
    apiClient.put<{ data: Drug }>(`/drugs/${id}`, data).then((r) => r.data.data),

  deleteDrug: (id: string) =>
    apiClient.delete(`/drugs/${id}`).then((r) => r.data),

  adjustStock: (id: string, quantity: number, notes?: string) =>
    apiClient.patch<{ data: Drug }>(`/drugs/${id}/stock`, { quantity, notes }).then((r) => r.data.data),

  // Prescriptions
  listPrescriptions: (params?: TableParams & { emr_id?: string; status?: string }) =>
    apiClient.get<PaginatedResponse<Prescription>>("/prescriptions", { params }).then((r) => r.data),

  dispensePrescription: (id: string) =>
    apiClient.patch<{ data: Prescription }>(`/prescriptions/${id}/dispense`).then((r) => r.data.data),

  verifyPrescription: (id: string) =>
    apiClient.patch<{ data: Prescription }>(`/prescriptions/${id}/verify`).then((r) => r.data.data),
};
