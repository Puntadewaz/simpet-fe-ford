import { apiClient } from "@/lib/api-client";
import type { DashboardMetrics } from "@/types";

export const dashboardService = {
  metrics: () =>
    apiClient.get<{ data: DashboardMetrics }>("/dashboard/metrics").then((r) => r.data.data),
};
