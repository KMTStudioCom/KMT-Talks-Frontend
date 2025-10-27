"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthenticatedFetch } from "./shared/auth";
import { API_HOST } from "./shared/constants";
import type {
  CouponListResponse,
  CouponResponse,
  CouponCreateData,
  UpdateCouponResponse,
  CouponUpdateData,
} from "./shared/types";

// --- Coupons ---
// Add this hook to fetch all coupons
export function useCoupons(page = 1, itemsPerPage = 50) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<CouponListResponse, Error>({
    queryKey: ["coupons", page, itemsPerPage], // Consistent with invalidation key
    queryFn: async () => {
      const response = await authFetch(
        `${API_HOST}coupon/?page=${page}&items_per_page=${itemsPerPage}` // Assumed endpoint
      );
      if (!response.ok) {
        throw new Error("Failed to fetch coupons");
      }
      return response.json();
    },
  });
}

// Add this hook to search coupons
export function useSearchCoupons(search: string, page = 1, itemsPerPage = 50) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<CouponListResponse, Error>({
    queryKey: ["coupons", "search", search, page, itemsPerPage],
    queryFn: async () => {
      if (!search) return { data: [], count: 0 }; // Return empty if search is empty
      const response = await authFetch(
        // Assuming search endpoint exists like this
        `${API_HOST}coupon/search/${encodeURIComponent(search)}?page=${page}&items_per_page=${itemsPerPage}`
      );
      if (!response.ok) {
        throw new Error("Failed to search coupons");
      }
      return response.json();
    },
    enabled: !!search, // Only run if search term is available
  });
}

export function useCoupon(code: string) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<CouponResponse, Error>({
    queryKey: ["coupon", code],
    queryFn: async () => {
      const response = await authFetch(`${API_HOST}coupon/${code}`);
      if (!response.ok) throw new Error("Failed to fetch coupon details");
      return response.json();
    },
    enabled: !!code,
  });
}

export function useCreateCoupon() {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<CouponResponse, Error, CouponCreateData>({
    mutationFn: async (data) => {
      const response = await authFetch(`${API_HOST}coupon/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create coupon");
      return response.json();
    },
    onSuccess: () => {
      // Invalidate list of coupons if such a query exists
      queryClient.invalidateQueries({ queryKey: ["coupons"] }); // Assuming a 'coupons' query key
    },
  });
}

export function useUpdateCoupon() {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<
    UpdateCouponResponse,
    Error,
    { code: string; data: CouponUpdateData }
  >({
    mutationFn: async ({ code, data }) => {
      const response = await authFetch(`${API_HOST}coupon/update/${code}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update coupon");
      return response.json();
    },
    onSuccess: (data, variables) => {
      // Invalidate this specific coupon query and potentially the list
      queryClient.invalidateQueries({ queryKey: ["coupon", variables.code] });
      queryClient.invalidateQueries({ queryKey: ["coupons"] }); // Assuming a 'coupons' query key
    },
  });
}

export function useDisableCoupon() {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<CouponResponse, Error, { code: string }>({
    mutationFn: async ({ code }) => {
      const response = await authFetch(`${API_HOST}coupon/disable/${code}`, {
        method: "POST",
      });
      if (!response.ok) throw new Error("Failed to disable coupon");
      return response.json();
    },
    onSuccess: (data, variables) => {
      // Invalidate this specific coupon query and potentially the list
      queryClient.invalidateQueries({ queryKey: ["coupon", variables.code] });
      queryClient.invalidateQueries({ queryKey: ["coupons"] }); // Assuming a 'coupons' query key
    },
  });
}

export function useDeleteCoupon(code: string) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<any, Error>({
    mutationFn: async () => {
      const res = await authFetch(`${API_HOST}coupon/delete/${code}`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to delete coupon");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
    },
  });
}

export function useToggleCouponActive(code: string, enable: boolean) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  const endpoint = enable ? "enable" : "disable";
  return useMutation<any, Error>({
    mutationFn: async () => {
      const res = await authFetch(`${API_HOST}coupon/${endpoint}/${code}`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to toggle coupon");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupon", code] });
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
    },
  });
}