import { apiClient } from "@/lib/api-client";
import type { Invoice, PaginatedResponse, TableParams, Payment } from "@/types";

export const billingService = {
  list: (params: TableParams & { status?: string }) =>
    apiClient.get<PaginatedResponse<Invoice>>("/invoices", { params }).then((r) => r.data),

  get: (id: string) =>
    apiClient.get<{ data: Invoice }>(`/invoices/${id}`).then((r) => r.data.data),

  create: (data: Partial<Invoice>) =>
    apiClient.post<{ data: Invoice }>("/invoices", data).then((r) => r.data.data),

  update: (id: string, data: Partial<Invoice>) =>
    apiClient.put<{ data: Invoice }>(`/invoices/${id}`, data).then((r) => r.data.data),

  pay: (id: string, payment: Partial<Payment>) =>
    apiClient.post<{ data: Invoice }>(`/invoices/${id}/payments`, payment).then((r) => r.data.data),

  print: (id: string) =>
    apiClient.get(`/invoices/${id}/print`, { responseType: "blob" }).then((r) => r.data),
};
