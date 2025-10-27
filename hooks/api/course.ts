"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthenticatedFetch } from "./shared/auth";
import { API_HOST } from "./shared/constants";
import type {
  Course,
  CourseContent,
  CourseContentInfo,
  CourseSearchResponse,
  CoursePayload,
  UnlockCourseResponse,
  UnlockedCoursesResponse,
} from "./shared/types";

export function useCourses(
  categoryId = -1,
  page = 1,
  perPage = 50,
  includeDisabled = false,
) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<{ data: Course[]; count: number }, Error>({
    queryKey: ["course-data", categoryId, page, perPage, includeDisabled],
    queryFn: async () => {
      const url = new URL(`${API_HOST}course/all`);
      url.searchParams.append("page", String(page));
      url.searchParams.append("items_per_page", String(perPage));
      if (categoryId !== -1) {
        url.searchParams.append("category_id", String(categoryId));
      }
      if (includeDisabled) {
        url.searchParams.append("enable", "false");
      }

      const response = await authFetch(url.toString());
      return await response.json();
    },
  });
}

export function useCourseContent(
  id: number | string,
  options?: { enabled?: boolean },
) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<CourseContent[], Error>({
    queryKey: ["course-content", id],
    queryFn: async () => {
      if (!id && id !== 0) {
        console.warn("useCourseContent called with invalid ID:", id);
        return [];
      }
      const response = await authFetch(
        `${API_HOST}course/${id}/content?items_per_page=500`,
      );
      if (!response.ok) {
        if (response.status === 404) {
          console.warn(`Course content not found for ID: ${id}`);
          return [];
        }
        const errorText = await response.text();
        let errorDetail = response.statusText || 'Unknown error';
        try {
          const errData: any = JSON.parse(errorText);
          errorDetail = errData?.detail || errData?.message || errorDetail;
        } catch {
          errorDetail = errorText || errorDetail;
        }
        throw new Error(`Failed to fetch course content: ${errorDetail}`);
      }
      const json = (await response.json()) as { data: CourseContent[] };
      return json.data;
    },
    enabled: options?.enabled,
    retry: (failureCount, error) => {
      if (
        error === null ||
        (error instanceof Error && error.message.includes("404"))
      ) {
        return false;
      }
      return failureCount < 3;
    },
  });
}

export function useCourseInfo(
  id: number | string,
  options?: { enabled?: boolean },
) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<Course | null, Error>({
    queryKey: ["course-info", id],
    queryFn: async () => {
      if (!id && id !== 0) {
        console.warn("useCourseInfo called with invalid ID:", id);
        return null;
      }
      const response = await authFetch(`${API_HOST}course/${id}/info`);
      if (!response.ok) {
        if (response.status === 404) {
          console.warn(`Course not found for ID: ${id}`);
          return null;
        }
        const errorText = await response.text();
        let errorDetail = response.statusText || 'Unknown error';
        try {
          const errData: any = JSON.parse(errorText);
          errorDetail = errData?.detail || errData?.message || errorDetail;
        } catch {
          errorDetail = errorText || errorDetail;
        }
        throw new Error(`Failed to fetch course info: ${errorDetail}`);
      }
      const courseData = (await response.json()) as unknown;
      return courseData && typeof courseData === "object" && "id" in courseData
        ? (courseData as Course)
        : null;
    },
    enabled: options?.enabled,
    retry: (failureCount, error) => {
      if (
        error === null ||
        (error instanceof Error && error.message.includes("404"))
      ) {
        return false;
      }
      return failureCount < 3;
    },
  });
}

export function useCourseContentInfo(
  id: number | string,
  contentId: number | string,
  options?: { enabled?: boolean },
) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<CourseContentInfo, Error>({
    queryKey: ["course-content-info", id, contentId],
    queryFn: async () => {
      const response = await authFetch(
        `${API_HOST}course/${id}/content/${contentId}`,
      );
      return await response.json();
    },
    staleTime: 1000 * 60 * 60 * 2, // 2h
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    ...options,
  });
}

export function useSearchCourses(
  search: string,
  page = 1,
  itemsPerPage = 10,
  options?: { enabled?: boolean; includeDisabled?: boolean },
) {
  const authFetch = useAuthenticatedFetch();
  const includeDisabled = options?.includeDisabled ?? false;

  return useQuery<CourseSearchResponse, Error>({
    queryKey: ["search-courses", search, page, itemsPerPage, includeDisabled],
    queryFn: async () => {
      const url = new URL(
        `${API_HOST}course/search/${encodeURIComponent(search)}`,
      );
      url.searchParams.append("page", String(page));
      url.searchParams.append("items_per_page", String(itemsPerPage));
      if (includeDisabled) {
        url.searchParams.append("enable", "false");
      }

      const response = await authFetch(url.toString());
      if (!response.ok) {
        throw new Error("Network response was not ok searching courses");
      }
      return await response.json();
    },
    enabled:
      options?.enabled !== undefined ? options.enabled && !!search : !!search, // Enable based on options and if search term exists
  });
}

export function useCreateCourse() {
  const authFetch = useAuthenticatedFetch();
  return useMutation<Course, Error, CoursePayload>({
    mutationFn: async (data) => {
      const res = await authFetch(`${API_HOST}course/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create course");
      return res.json();
    },
  });
}

export function useUpdateCourse(courseId: number) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<Course, Error, Partial<CoursePayload>>({
    mutationFn: async (data) => {
      const res = await authFetch(`${API_HOST}course/update/${courseId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update course");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course-info", courseId] });
    },
  });
}

export function useDeleteCourse(courseId: number) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<any, Error>({
    mutationFn: async () => {
      const res = await authFetch(`${API_HOST}course/delete/${courseId}`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to delete course");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course-data"] });
    },
  });
}

export function useUploadCourseThumbnail(courseId: number) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<any, Error, File>({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append("thumbnail", file);
      const res = await authFetch(`${API_HOST}course/${courseId}/thumbnail`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Failed to upload thumbnail");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course-info", courseId] });
    },
  });
}

// --- Course Unlocking ---
export function useUnlockCourse() {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<
    UnlockCourseResponse,
    Error,
    { courseId: number | string }
  >({
    mutationFn: async ({ courseId }) => {
      const response = await authFetch(`${API_HOST}course/${courseId}/unlock`, {
        method: "POST",
      });
      if (!response.ok) {
        // Try to parse error response for more details
        try {
          const errData: any = await response.json();
          throw new Error(errData?.detail || "Failed to unlock course");
        } catch {
          throw new Error("Failed to unlock course");
        }
      }
      return response.json();
    },
    onSuccess: (data, variables) => {
      if (data.success) {
        // Invalidate related queries, e.g., unlocked courses, course content info
        queryClient.invalidateQueries({ queryKey: ["unlocked-courses"] });
        queryClient.invalidateQueries({
          queryKey: ["course-content-info", variables.courseId],
        });
        // Potentially invalidate user balance if unlocking costs coins
        queryClient.invalidateQueries({ queryKey: ["coin-balance"] });
      }
    },
  });
}

export function useUserUnlockedCourses(
  page = 1,
  itemsPerPage = 50,
  options?: { enabled?: boolean },
) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<UnlockedCoursesResponse, Error>({
    queryKey: ["user-unlocked-courses", page, itemsPerPage],
    queryFn: async () => {
      const response = await authFetch(
        `${API_HOST}course/unlocked/me?page=${page}&items_per_page=${itemsPerPage}`,
      );
      if (!response.ok) throw new Error("Failed to fetch unlocked courses");
      return response.json();
    },
    ...options,
  });
}

export function useUnlockedCourses(page = 1, itemsPerPage = 50) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<UnlockedCoursesResponse, Error>({
    queryKey: ["unlocked-courses", page, itemsPerPage],
    queryFn: async () => {
      const response = await authFetch(
        `${API_HOST}course/unlocked?page=${page}&items_per_page=${itemsPerPage}`,
      );
      if (!response.ok) throw new Error("Failed to fetch unlocked courses");
      return response.json();
    },
  });
}
