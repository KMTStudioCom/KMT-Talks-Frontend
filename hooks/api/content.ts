"use client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuthenticatedFetch } from "./shared/auth";
import { API_HOST } from "./shared/constants";
import type {
  RoleWithPermissions,
  Tutor,
  TutorResponse,
  Tag,
  TagResponse,
  Category,
  CategoryResponse,
} from "./shared/types";

// ==================== ROLES ====================
export function useRoles() {
  const authFetch = useAuthenticatedFetch();
  return useQuery<{ data: RoleWithPermissions[]; count: number }, Error>({
    queryKey: ["roles"],
    queryFn: async () => {
      const response = await authFetch(`${API_HOST}role/all`);
      return await response.json();
    },
  });
}

export function useGrantRole() {
  const authFetch = useAuthenticatedFetch();
  return useMutation({
    mutationFn: async ({
      target_uid,
      target_group_id,
      role_payload,
    }: {
      target_uid: string;
      target_group_id: number;
      role_payload: number | string;
    }) => {
      const response = await authFetch(`${API_HOST}role/grant`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          target_uid,
          target_group_id,
          role_payload,
        }),
      });
      if (!response.ok) throw new Error("Failed to grant role");
      return response.json();
    },
  });
}

export function useRevokeRole() {
  const authFetch = useAuthenticatedFetch();
  return useMutation({
    mutationFn: async ({
      target_uid,
      target_group_id,
      role_payload,
    }: {
      target_uid: string;
      target_group_id: number;
      role_payload: number | string;
    }) => {
      const response = await authFetch(`${API_HOST}role/revoke`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          target_uid,
          target_group_id,
          role_payload,
        }),
      });
      if (!response.ok) throw new Error("Failed to revoke role");
      return response.json();
    },
  });
}

// ==================== TUTORS ====================
export function useTutor(id: number) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<Tutor>({
    queryKey: ["tutor", id],
    queryFn: async () => {
      const response = await authFetch(`${API_HOST}tutors/${id}`);
      if (!response.ok) throw new Error("Failed to fetch tutor");
      return response.json();
    },
  });
}

export function useUpdateTutor() {
  const authFetch = useAuthenticatedFetch();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Tutor> }) => {
      const response = await authFetch(`${API_HOST}tutors/${id}/update`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update tutor");
      return response.json();
    },
  });
}

export function useCreateTutor() {
  const authFetch = useAuthenticatedFetch();
  return useMutation({
    mutationFn: async (data: Omit<Tutor, "id">) => {
      const response = await authFetch(`${API_HOST}tutors/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create tutor");
      return response.json();
    },
  });
}

export function useDeleteTutor() {
  const authFetch = useAuthenticatedFetch();
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await authFetch(`${API_HOST}tutors/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete tutor");
      return response.json();
    },
  });
}

export function useTutors(page = 1, itemsPerPage = 50) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<TutorResponse>({
    queryKey: ["tutors", page, itemsPerPage],
    queryFn: async () => {
      const response = await authFetch(
        `${API_HOST}tutors/all?page=${page}&items_per_page=${itemsPerPage}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch tutors");
      }
      return response.json();
    },
  });
}

export function useSearchTutors(search: string, page = 1, itemsPerPage = 50) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<TutorResponse>({
    queryKey: ["tutors", "search", search, page, itemsPerPage],
    queryFn: async () => {
      if (!search) return { data: [], count: 0 } as TutorResponse;
      const response = await authFetch(
        `${API_HOST}tutors/search/${encodeURIComponent(search)}&page=${page}&items_per_page=${itemsPerPage}`
      );
      if (!response.ok) {
        throw new Error("Failed to search tutors");
      }
      return response.json();
    },
    enabled: !!search,
  });
}

// ==================== TAGS ====================
export function useTag(id: number) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<Tag>({
    queryKey: ["tag", id],
    queryFn: async () => {
      const response = await authFetch(`${API_HOST}tags/${id}`);
      if (!response.ok) throw new Error("Failed to fetch tag");
      return response.json();
    },
  });
}

export function useUpdateTag() {
  const authFetch = useAuthenticatedFetch();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Tag> }) => {
      const response = await authFetch(`${API_HOST}tags/${id}/update`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update tag");
      return response.json();
    },
  });
}

export function useCreateTag() {
  const authFetch = useAuthenticatedFetch();
  return useMutation({
    mutationFn: async (data: Omit<Tag, "id">) => {
      const response = await authFetch(`${API_HOST}tags/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create tag");
      return response.json();
    },
  });
}

export function useDeleteTag() {
  const authFetch = useAuthenticatedFetch();
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await authFetch(`${API_HOST}tags/${id}/delete`, {
        method: "POST",
      });
      if (!response.ok) throw new Error("Failed to delete tag");
      return response.json();
    },
  });
}

export function useTags(page = 1, itemsPerPage = 50) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<TagResponse>({
    queryKey: ["tags", page, itemsPerPage],
    queryFn: async () => {
      const response = await authFetch(
        `${API_HOST}tags/all?page=${page}&items_per_page=${itemsPerPage}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch tutors");
      }
      return response.json();
    },
  });
}

export function useSearchTags(search: string, page = 1, itemsPerPage = 50) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<TagResponse, Error>({
    queryKey: ["search-tags", search, page, itemsPerPage],
    queryFn: async () => {
      const response = await authFetch(
        `${API_HOST}management/tag/search/${encodeURIComponent(search)}?page=${page}&items_per_page=${itemsPerPage}`
      );
      return await response.json();
    },
    enabled: !!search, // Only run query if search term is provided
  });
}

// ==================== CATEGORIES ====================
export function useCategories(page = 1, itemsPerPage = 50) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<CategoryResponse>({
    queryKey: ["categories", page, itemsPerPage],
    queryFn: async () => {
      const response = await authFetch(
        `${API_HOST}category/all?page=${page}&items_per_page=${itemsPerPage}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }
      return response.json();
    },
  });
}

export function useCategory(id: number) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<Category>({
    queryKey: ["category", id],
    queryFn: async () => {
      const response = await authFetch(`${API_HOST}category/${id}`);
      if (!response.ok) throw new Error("Failed to fetch category");
      return response.json();
    },
  });
}

export function useUpdateCategory() {
  const authFetch = useAuthenticatedFetch();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: Partial<Category>;
    }) => {
      const response = await authFetch(`${API_HOST}category/${id}/update`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update category");
      return response.json();
    },
  });
}

export function useCreateCategory() {
  const authFetch = useAuthenticatedFetch();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      description: string | null;
      icon_uri: string | null;
    }) => {
      const response = await authFetch(`${API_HOST}category/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create category");
      return response.json();
    },
  });
}

export function useDeleteCategory() {
  const authFetch = useAuthenticatedFetch();
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await authFetch(`${API_HOST}category/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete category");
      return response.json();
    },
  });
}