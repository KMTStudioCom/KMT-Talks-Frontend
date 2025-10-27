"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthenticatedFetch } from "./shared/auth";
import { API_HOST } from "./shared/constants";
import type {
  UserBalanceResponse,
  ListTransactionsResponse,
  TransactionResponse,
  DailyCheckinResponse,
  DailyCheckinInfoResponse,
} from "./shared/types";

// --- Coin & Transactions ---
export function useUserCoinBalance(options?: { enabled?: boolean }) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<UserBalanceResponse, Error>({
    queryKey: ["user-coin-balance"],
    queryFn: async () => {
      const response = await authFetch(`${API_HOST}coin/balance/me`);
      if (!response.ok) throw new Error("Failed to fetch coin balance");
      return response.json();
    },
    ...options,
  });
}

export function useTransactions(
  userId: string | "me",
  page = 1,
  itemsPerPage = 20,
  startDate?: string,
  endDate?: string,
) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<ListTransactionsResponse, Error>({
    queryKey: ["transactions", userId, page, itemsPerPage, startDate, endDate],
    queryFn: async () => {
      const url = new URL(`${API_HOST}tx/list/${userId}`); // Assuming {payload} is implicit via JWT
      url.searchParams.append("page", String(page));
      url.searchParams.append("items_per_page", String(itemsPerPage));
      if (startDate) url.searchParams.append("date_start", startDate);
      if (endDate) url.searchParams.append("date_end", endDate);

      const response = await authFetch(url.toString());
      if (!response.ok) throw new Error("Failed to fetch transactions");
      return response.json();
    },
  });
}

export function useTransaction(txId: string) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<TransactionResponse, Error>({
    queryKey: ["transaction", txId],
    queryFn: async () => {
      const response = await authFetch(`${API_HOST}tx/id/${txId}`);
      if (!response.ok) throw new Error("Failed to fetch transaction details");
      return response.json();
    },
    enabled: !!txId,
  });
}

// --- Daily Check-in ---
export function useDailyCheckin(options?: { enabled?: boolean }) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<DailyCheckinResponse, Error>({
    mutationFn: async () => {
      const response = await authFetch(`${API_HOST}daily_checkin/`, {
        method: "POST",
      });
      if (!response.ok) {
        try {
          const errData: any = await response.json();
          throw new Error(
            errData?.detail || "Failed to perform daily check-in",
          );
        } catch {
          throw new Error("Failed to perform daily check-in");
        }
      }
      return response.json();
    },
    onSuccess: () => {
      // Invalidate balance, transactions, and check-in info after check-in
      queryClient.invalidateQueries({ queryKey: ["user-coin-balance"] }); // Corrected key
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["daily-checkin-info"] }); // Added invalidation
    },
    ...options,
  });
}

// --- Daily Check-in Info ---
export function useDailyCheckinInfo(options?: { enabled?: boolean }) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<DailyCheckinInfoResponse, Error>({
    queryKey: ["daily-checkin-info"],
    queryFn: async () => {
      const response = await authFetch(`${API_HOST}daily_checkin/info`);
      if (!response.ok) {
        try {
          const errData: any = await response.json();
          throw new Error(
            errData?.detail || "Failed to fetch daily check-in info",
          );
        } catch {
          throw new Error("Failed to fetch daily check-in info");
        }
      }
      return response.json();
    },
    ...options,
  });
}
