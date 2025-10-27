"use client";
import { useMutation } from "@tanstack/react-query";
import { useAuthenticatedFetch } from "./shared/auth";
import { API_HOST } from "./shared/constants";
import type { VerifyAndIssuePayload } from "./shared/types";

// ==================== AUTH ====================
export function useAuthVerifyAndIssue() {
  const authFetch = useAuthenticatedFetch();
  return useMutation<
    { jwt: string; global_roles: string[] },
    Error,
    VerifyAndIssuePayload
  >({
    mutationFn: async (data) => {
      const res = await authFetch(`${API_HOST}auth/verify_and_issue`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to verify and issue token");
      return res.json();
    },
  });
}

export function useAuthRefresh() {
  const authFetch = useAuthenticatedFetch();
  return useMutation<{ jwt: string; global_roles: string[] }, Error>({
    mutationFn: async () => {
      const res = await authFetch(`${API_HOST}auth/refresh`);
      if (!res.ok) throw new Error("Failed to refresh token");
      return res.json();
    },
  });
}

export function useLogout() {
  const authFetch = useAuthenticatedFetch();
  return useMutation({
    mutationFn: async () => {
      const response = await authFetch(`${API_HOST}auth/logout`, {
        method: "POST",
      });
      if (!response.ok) throw new Error("Failed to logout");
      // Clear the access token cookie
      document.cookie =
        "access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      return response.json();
    },
  });
}