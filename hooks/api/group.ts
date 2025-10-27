"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthenticatedFetch } from "./shared/auth";
import { API_HOST } from "./shared/constants";
import type {
  Group,
  GroupsResponse,
  GroupMember,
  CreateGroupPayload,
  UpdateGroupPayload,
  UploadGroupImageResponse,
  Course,
} from "./shared/types";

export function useGroups(page = 1, perPage = 50, includeDisabled = false) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<{ data: Group[]; count: number }, Error>({
    queryKey: ["group-data", page, perPage, includeDisabled],
    queryFn: async () => {
      const url = new URL(`${API_HOST}group/all`);
      url.searchParams.append("page", String(page));
      url.searchParams.append("items_per_page", String(perPage));
      if (includeDisabled) {
        url.searchParams.append("enable", "false");
      }

      const response = await authFetch(url.toString());
      return await response.json();
    },
  });
}

export function useMyGroups() {
  const authFetch = useAuthenticatedFetch();
  return useQuery<GroupsResponse, Error>({
    queryKey: ["my-groups"],
    queryFn: async () => {
      const response = await authFetch(`${API_HOST}group/me`);
      return await response.json();
    },
  });
}

export function useCreateGroup() {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<Group, Error, CreateGroupPayload>({
    mutationFn: async (data) => {
      const response = await authFetch(`${API_HOST}group/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create group");
      return response.json();
    },
    onSuccess: () => {
      // Invalidate my groups & group list queries
      queryClient.invalidateQueries({ queryKey: ["my-groups"] });
      queryClient.invalidateQueries({ queryKey: ["group-data"] });
    },
  });
}

export function useGroupInfo(id: number | string) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<Group | null, Error>({
    queryKey: ["group-info", id],
    queryFn: async () => {
      if (!id && id !== 0) {
        console.warn("useGroupInfo called with invalid ID:", id);
        return null;
      }
      const response = await authFetch(`${API_HOST}group/id/${id}`);
      if (!response.ok) {
        if (response.status === 404) {
          console.warn(`Group not found for ID: ${id}`);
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
        throw new Error(`Failed to fetch group info: ${errorDetail}`);
      }
      const groupData = (await response.json()) as unknown;
      return groupData && typeof groupData === "object" && "id" in groupData
        ? (groupData as Group)
        : null;
    },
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

export function useGroupCourses(
  id: number | string,
  page: number = 1,
  perPage: number = 50,
  includeDisabled = false,
) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<{ data: Course[]; count: number }, Error>({
    queryKey: ["group-courses", id, page, perPage, includeDisabled],
    queryFn: async () => {
      const url = new URL(`${API_HOST}group/${id}/course`);
      url.searchParams.append("page", String(page));
      url.searchParams.append("items_per_page", String(perPage));
      if (includeDisabled) {
        url.searchParams.append("enable", "false");
      }

      const response = await authFetch(url.toString());
      return await response.json();
    },
  });
}

export function useUpdateGroup(groupId: number) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<Group, Error, UpdateGroupPayload>({
    mutationFn: async (data) => {
      const res = await authFetch(`${API_HOST}group/update/${groupId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update group");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group-info", groupId] });
      queryClient.invalidateQueries({ queryKey: ["group-data"] });
      queryClient.invalidateQueries({ queryKey: ["my-groups"] });
    },
  });
}

export function useUploadGroupImage(groupId: number) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<
    UploadGroupImageResponse,
    Error,
    { file: File; title?: string; description?: string }
  >({
    mutationFn: async ({ file, title, description }) => {
      const formData = new FormData();
      formData.append("image", file);
      if (title) formData.append("title", title);
      if (description) formData.append("description", description);
      const res = await authFetch(`${API_HOST}group/${groupId}/image`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Failed to upload group image");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group-info", groupId] });
    },
  });
}

export function useGroupMembers(
  groupId: number,
  rolePayload?: number | string,
  page = 1,
  itemsPerPage = 10,
) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<{ data: GroupMember[]; count: number }, Error>({
    queryKey: ["group-members", groupId, rolePayload, page, itemsPerPage],
    queryFn: async () => {
      const url = new URL(`${API_HOST}group/${groupId}/members`);
      if (rolePayload)
        url.searchParams.append("role_payload", String(rolePayload));
      url.searchParams.append("page", String(page));
      url.searchParams.append("items_per_page", String(itemsPerPage));
      const res = await authFetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch group members");
      return (await res.json()) as { data: GroupMember[]; count: number };
    },
  });
}