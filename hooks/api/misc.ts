"use client";
import { useQuery } from "@tanstack/react-query";
import { useAuthenticatedFetch } from "./shared/auth";
import { API_HOST } from "./shared/constants";
import type { LandingPageCourseSection } from "./shared/types";

// ==================== LANDING PAGE ====================
export function useLandingPage() {
  const authFetch = useAuthenticatedFetch();
  return useQuery<LandingPageCourseSection[], Error>({
    queryKey: ["landing-page"],
    queryFn: async () => {
      const response = await authFetch(`${API_HOST}management/landing_page`);
      return await response.json();
    },
  });
}

export function useLandingPageConfig() {
  const authFetch = useAuthenticatedFetch();
  return useQuery<any, Error>({
    queryKey: ["landing-page-config"],
    queryFn: async () => {
      const response = await authFetch(
        `${API_HOST}management/landing_page/version/enable`
      );
      const data = (await response.json()) as { data?: any } | null;
      return data?.data ?? null;
    },
  });
}