"use client";
import { useQuery } from "@tanstack/react-query";
import { useAuthenticatedFetch } from "./shared/auth";
import { API_HOST } from "./shared/constants";
import type {
  StatsViewCountResponse,
  CourseViewRankResponse,
  ContentViewRankResponse,
  RangeType,
} from "./shared/types";

function getDateRange(range: RangeType) {
  const now = new Date();
  let startDate: Date;
  let endDate: Date;
  switch (range) {
    case "month": {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0); // last day prev month
      break;
    }
    case "year": {
      startDate = new Date(now.getFullYear(), 0, 1);
      endDate = new Date(now.getFullYear(), 11, 31);
      break;
    }
    case "week":
    default: {
      const day = now.getDay();
      const diffToMonday = (day === 0 ? -6 : 1) - day; // Monday first
      startDate = new Date(now);
      startDate.setDate(now.getDate() + diffToMonday);
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
      break;
    }
  }
  const start = startDate.toISOString().split("T")[0];
  const end = endDate.toISOString().split("T")[0];
  return { start, end };
}

// wrapper for existing code compatibility
const getThisWeekDateRange = () => getDateRange("week");

export function useViewStats(range: RangeType = "week") {
  const authFetch = useAuthenticatedFetch();
  const { start, end } = getDateRange(range);
  return useQuery<StatsViewCountResponse, Error>({
    queryKey: ["view-stats", range, start, end],
    queryFn: async () => {
      const url = new URL(
        `${API_HOST}management/stats/get_all_content_view_count_by_date_period`,
      );
      url.searchParams.append("date_start", start);
      url.searchParams.append("date_end", end);
      const res = await authFetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch stats");
      return res.json();
    },
  });
}

// backward compat
export function useWeeklyViewStats() {
  const authFetch = useAuthenticatedFetch();
  const { start, end } = getThisWeekDateRange();
  return useQuery<StatsViewCountResponse, Error>({
    queryKey: ["weekly-view-stats", start, end],
    queryFn: async () => {
      const url = new URL(
        `${API_HOST}management/stats/get_all_content_view_count_by_date_period`,
      );
      url.searchParams.append("date_start", start);
      url.searchParams.append("date_end", end);
      const res = await authFetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch stats");
      return res.json();
    },
  });
}

export function useCourseViewRank(topN = 5, range: RangeType = "week") {
  const authFetch = useAuthenticatedFetch();
  const { start, end } = getDateRange(range);
  return useQuery<CourseViewRankResponse, Error>({
    queryKey: ["course-view-rank", topN, start, end],
    queryFn: async () => {
      const url = new URL(`${API_HOST}management/stats/course_view_mins_rank`);
      url.searchParams.append("top", String(topN));
      url.searchParams.append("date_start", start);
      url.searchParams.append("date_end", end);
      const res = await authFetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch course rank");
      return res.json();
    },
  });
}

export function useContentViewRank(
  itemsPerPage = 5,
  range: RangeType = "week",
) {
  const authFetch = useAuthenticatedFetch();
  const { start, end } = getDateRange(range);
  return useQuery<ContentViewRankResponse, Error>({
    queryKey: ["content-view-rank", itemsPerPage, start, end],
    queryFn: async () => {
      const url = new URL(`${API_HOST}management/stats/content_view_mins_rank`);
      url.searchParams.append("date_start", start);
      url.searchParams.append("date_end", end);
      url.searchParams.append("page", "1");
      url.searchParams.append("items_per_page", String(itemsPerPage));
      const res = await authFetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch content rank");
      return res.json();
    },
  });
}