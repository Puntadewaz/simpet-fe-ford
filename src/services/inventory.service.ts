import { apiClient } from "@/lib/api-client";
import type { InventoryItem, StockMovement, PaginatedResponse, TableParams } from "@/types";

export const inventoryService = {
  listItems: (params?: TableParams & { category?: string; low_stock?: boolean }) =>
    apiClient.get<PaginatedResponse<InventoryItem>>("/inventory", { params }).then((r) => r.data),

  getItem: (id: string) =>
    apiClient.get<{ data: InventoryItem }>(`/inventory/${id}`).then((r) => r.data.data),

  createItem: (data: Partial<InventoryItem>) =>
    apiClient.post<{ data: InventoryItem }>("/inventory", data).then((r) => r.data.data),

  updateItem: (id: string, data: Partial<InventoryItem>) =>
    apiClient.put<{ data: InventoryItem }>(`/inventory/${id}`, data).then((r) => r.data.data),

  deleteItem: (id: string) =>
    apiClient.delete(`/inventory/${id}`).then((r) => r.data),

  // Stock movements
  listMovements: (params?: TableParams & { item_id?: string; type?: string }) =>
    apiClient.get<PaginatedResponse<StockMovement>>("/inventory/movements", { params }).then((r) => r.data),

  addMovement: (data: Omit<StockMovement, "id" | "created_at">) =>
    apiClient.post<{ data: StockMovement }>("/inventory/movements", data).then((r) => r.data.data),

  stockOpname: (items: { item_id: string; actual_stock: number; notes?: string }[]) =>
    apiClient.post<{ data: StockMovement[] }>("/inventory/opname", { items }).then((r) => r.data.data),
};
