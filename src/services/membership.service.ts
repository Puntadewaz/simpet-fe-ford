import { apiClient } from "@/lib/api-client";
import type { Membership, MembershipPackage, PaginatedResponse, TableParams } from "@/types";

export const membershipService = {
  listMembers: (params?: TableParams & { tier?: string; active?: boolean }) =>
    apiClient.get<PaginatedResponse<Membership>>("/memberships", { params }).then((r) => r.data),

  getMember: (id: string) =>
    apiClient.get<{ data: Membership }>(`/memberships/${id}`).then((r) => r.data.data),

  getMemberByOwner: (owner_id: string) =>
    apiClient.get<{ data: Membership }>(`/memberships/owner/${owner_id}`).then((r) => r.data.data),

  createMember: (data: Partial<Membership>) =>
    apiClient.post<{ data: Membership }>("/memberships", data).then((r) => r.data.data),

  updateMember: (id: string, data: Partial<Membership>) =>
    apiClient.put<{ data: Membership }>(`/memberships/${id}`, data).then((r) => r.data.data),

  addPoints: (id: string, points: number, reason?: string) =>
    apiClient.patch<{ data: Membership }>(`/memberships/${id}/points`, { points, reason }).then((r) => r.data.data),

  redeemPoints: (id: string, points: number) =>
    apiClient.patch<{ data: Membership }>(`/memberships/${id}/redeem`, { points }).then((r) => r.data.data),

  // Packages
  listPackages: (params?: TableParams) =>
    apiClient.get<PaginatedResponse<MembershipPackage>>("/membership-packages", { params }).then((r) => r.data),

  purchasePackage: (member_id: string, package_id: string) =>
    apiClient.post<{ data: MembershipPackage }>(`/memberships/${member_id}/packages`, { package_id }).then((r) => r.data.data),

  usePackageSession: (member_id: string, package_id: string) =>
    apiClient.patch<{ data: MembershipPackage }>(`/memberships/${member_id}/packages/${package_id}/use`).then((r) => r.data.data),
};
