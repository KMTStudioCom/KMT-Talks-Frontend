"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthenticatedFetch } from "./shared/auth";
import { API_HOST } from "./shared/constants";
import type {
  User,
  UserResponse,
  User_info_and_groups_data,
  ActivityHistory,
} from "./shared/types";

export function useUsers(page = 1, perPage = 50) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<UserResponse>({
    queryKey: [`users_${page}_${perPage}`],
    queryFn: async () => {
      const response = await authFetch(
        `${API_HOST}management/users/all?page=${page}&items_per_page=${perPage}`,
      );
      return response.json();
    },
  });
}

export function useSearchUsers(search: string, page = 1, itemsPerPage = 50) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<UserResponse>({
    queryKey: [`users_search_${search}_${page}_${itemsPerPage}`],
    queryFn: async () => {
      const response = await authFetch(
        `${API_HOST}management/users/search/${search}?page=${page}&items_per_page=${itemsPerPage}`,
      );
      return response.json();
    },
    enabled: search !== "",
  });
}

// Updated hook to fetch specific user info using the management endpoint
export function useUserInfo(userId: string | undefined) {
  const authFetch = useAuthenticatedFetch();
  // The hook now returns User | null, representing the user_info part
  return useQuery<User | null, Error>({
    queryKey: ["user-info", userId],
    queryFn: async () => {
      if (!userId) {
        return null; // Return null if userId is not provided
      }
      // Use the correct management endpoint
      const response = await authFetch(`${API_HOST}management/users/${userId}`);
      if (!response.ok) {
        if (response.status === 404) {
          console.warn(`User not found for ID: ${userId}`);
          return null; // Return null for 404
        }
        throw new Error(`Failed to fetch user info: ${response.statusText}`);
      }
      // Parse the full response
      const responseData: User_info_and_groups_data = await response.json();
      // Extract and return only the user_info part
      return responseData?.user_info ?? null;
    },
    enabled: !!userId, // Only run query if userId is available
    retry: (failureCount, error) => {
      if (
        error === null ||
        (error instanceof Error && error.message.includes("404"))
      ) {
        return false; // Don't retry on 404 or null error
      }
      return failureCount < 3; // Retry other errors up to 3 times
    },
  });
}

export function useActivityHistory(options?: { enabled?: boolean }) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<ActivityHistory[], Error>({
    queryKey: ["activity-history"],
    queryFn: async () => {
      const response = await authFetch(`${API_HOST}activity/history`);
      return await response.json();
    },
    ...options,
  });
}

// ==================== USER ADMIN ====================
export function useToggleUserEnabled(uid: string, enable: boolean) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<any, Error>({
    mutationFn: async () => {
      const endpoint = enable ? "enable" : "disable";
      const res = await authFetch(
        `${API_HOST}management/users/${uid}/${endpoint}`,
        {
          method: "POST",
        },
      );
      if (!res.ok) throw new Error("Failed to toggle user state");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-info", uid] });
    },
  });
}

export function useResetUserPassword(uid: string) {
  const authFetch = useAuthenticatedFetch();
  return useMutation<any, Error>({
    mutationFn: async () => {
      const res = await authFetch(
        `${API_HOST}management/users/${uid}/reset_password`,
        {
          method: "POST",
        },
      );
      if (!res.ok) throw new Error("Failed to reset password");
      return res.json();
    },
  });
}
