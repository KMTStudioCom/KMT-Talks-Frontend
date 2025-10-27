"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthenticatedFetch } from "./shared/auth";
import { API_HOST } from "./shared/constants";
import type {
  Contribution,
  ContributionListResponse,
  ContributionDetail,
  SubmitFilesPayload,
  UpdateCourseInfoPayload,
  ContributionUploadResponse,
  ContentThumbnailUploadParams,
  ContentVideoUploadParams,
  ContentSubtitleUploadParams,
  MailingAddressData,
  ContractUploadResponse,
} from "./shared/types";

 // 列出投稿
export type ContributionQueryType = "or";
export type ContributionContractStatus = "not_generated" | "generated" | "signed";
export type ContributionsFilter =
  | "all"
  | string
  | {
      status?: string; // e.g., "pending,release_pending"
      contract_status?: ContributionContractStatus;
      query_type?: ContributionQueryType; // when "or", applies OR between status and contract_status
    };

export function useContributions(
  page = 1,
  itemsPerPage = 10,
  filter: ContributionsFilter = "all",
) {
  const authFetch = useAuthenticatedFetch();

  // Normalize filter for query key stability
  const filterKey =
    typeof filter === "string" ? filter : JSON.stringify(filter || {});

  return useQuery<ContributionListResponse, Error>({
    queryKey: ["contributions", page, itemsPerPage, filterKey],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        items_per_page: String(itemsPerPage),
      });

      if (typeof filter === "string") {
        if (filter !== "all" && filter.trim().length > 0) {
          params.append("status", filter);
        }
      } else if (filter && typeof filter === "object") {
        const { status, contract_status, query_type } = filter;
        if (status && status.trim().length > 0) {
          params.append("status", status);
        }
        if (contract_status) {
          params.append("contract_status", contract_status);
        }
        if (query_type === "or") {
          params.append("query_type", "or");
        }
      }

      const res = await authFetch(
        `${API_HOST}contribution/all?${params.toString()}`,
        {
          headers: {
            Accept: "application/json",
          },
        },
      );
      if (!res.ok) throw new Error("Failed to fetch contributions");
      return res.json();
    },
  });
}

// 取得投稿詳情
export function useContribution(uid: string | undefined) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<ContributionDetail, Error>({
    queryKey: ["contribution", uid],
    enabled: !!uid,
    queryFn: async () => {
      const res = await authFetch(`${API_HOST}contribution/${uid}`, {
        headers: {
          Accept: "application/json",
        },
      });
      if (!res.ok) {
        const errorData: any = await res.json().catch(() => ({}));
        const errorMessage =
          errorData?.detail || "Failed to fetch contribution";
        throw new Error(errorMessage);
      }
      return res.json();
    },
  });
}

// 審核動作
export function useApproveContribution(uid: string | undefined) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!uid) throw new Error("Contribution UID is required");

      const response = await authFetch(`${API_HOST}contribution/${uid}/approve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        try {
          const errJson: any = await response.json();
          const detail = errJson?.detail || errJson?.message;
          if (detail) throw new Error(detail);
        } catch (_) {
          // ignore parse error
        }
        throw new Error("Failed to approve contribution status");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contributions"] });
      queryClient.invalidateQueries({ queryKey: ["contribution", uid] });
    },
  });
}

export function useRejectContribution(uid: string | undefined) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!uid) throw new Error("Contribution UID is required");

      const response = await authFetch(`${API_HOST}contribution/${uid}/reject`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        try {
          const errJson: any = await response.json();
          const detail = errJson?.detail || errJson?.message;
          if (detail) throw new Error(detail);
        } catch (_) {
          // ignore parse error
        }
        throw new Error("Failed to reject contribution status");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contributions"] });
      queryClient.invalidateQueries({ queryKey: ["contribution", uid] });
    },
  });
}

export function useReleaseContribution(uid: string | undefined) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!uid) throw new Error("Contribution UID is required");

      const response = await authFetch(`${API_HOST}contribution/${uid}/release`, {
        method: "POST",
      });

      if (!response.ok) {
        try {
          const errJson: any = await response.json();
          const detail = errJson?.detail || errJson?.message;
          if (detail) throw new Error(detail);
        } catch (_) {
          // ignore parse error
        }
        throw new Error("Failed to release contribution");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contributions"] });
      queryClient.invalidateQueries({ queryKey: ["contribution", uid] });
    },
  });
}

// ==================== CONTRIBUTION EXTRA ====================
export function useContributionBond(uid: string) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<any, Error>({
    queryKey: ["contribution-bond", uid],
    enabled: !!uid,
    queryFn: async () => {
      const res = await authFetch(`${API_HOST}contribution/${uid}/bond`);
      if (!res.ok) throw new Error("Failed to fetch bond status");
      return res.json();
    },
  });
}

export function useContributionBondMutate(uid: string) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<any, Error>({
    mutationFn: async () => {
      const res = await authFetch(`${API_HOST}contribution/${uid}/bond`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to bond account");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contribution-bond", uid] });
    },
  });
}

export function useContributionSubmitFilesPreview(uid: string) {
  const authFetch = useAuthenticatedFetch();
  return useMutation<any, Error, { youtube_playlist_link?: string }>({
    mutationFn: async (data) => {
      const res = await authFetch(
        `${API_HOST}contribution/${uid}/submit_files/preview`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        },
      );

      if (!res.ok) {
        // 尝试从后端响应中提取更具体的错误信息
        try {
          const errJson: any = await res.json();
          const detail = errJson?.detail || errJson?.message;
          if (detail) throw new Error(detail);
        } catch (_) {
          // ignore parse error
        }
        throw new Error("Failed to get preview");
      }

      return res.json();
    },
  });
}

export function useContributionSubmitFiles(uid: string) {
  const authFetch = useAuthenticatedFetch();
  return useMutation<any, Error, SubmitFilesPayload>({
    mutationFn: async (payload) => {
      const res = await authFetch(`${API_HOST}contribution/${uid}/submit_files`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to submit files");
      return res.json();
    },
  });
}

// ==================== COURSE INFO UPDATE ====================
export function useUpdateContributionCourseInfo(contributionUid: string) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<string, Error, UpdateCourseInfoPayload>({
    mutationFn: async (payload) => {
      const res = await authFetch(
        `${API_HOST}contribution/${contributionUid}/course_info`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );
      if (!res.ok) {
        const errorData: any = await res.json().catch(() => ({}));
        throw new Error(errorData?.detail || "Failed to update course info");
      }
      return res.json();
    },
    onSuccess: () => {
      // Invalidate contribution data to refresh the view
      queryClient.invalidateQueries({
        queryKey: ["contribution", contributionUid],
      });
    },
  });
}

// ==================== CONTRIBUTION UPLOADS ====================
export function useUploadContentThumbnail(contributionUid: string) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<
    ContributionUploadResponse,
    Error,
    ContentThumbnailUploadParams
  >({
    mutationFn: async ({ file, content_name }) => {
      const formData = new FormData();
      formData.append("file", file);

      const res = await authFetch(
        `${API_HOST}contribution/${contributionUid}/content/thumbnail?content_name=${encodeURIComponent(content_name)}`,
        {
          method: "POST",
          body: formData,
        },
      );
      if (!res.ok) {
        const errorData: any = await res.json().catch(() => ({}));
        throw new Error(
          errorData?.detail || "Failed to upload content thumbnail",
        );
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["contribution", contributionUid],
      });
    },
  });
}

export function useUploadCourseBanner(contributionUid: string) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<ContributionUploadResponse, Error, File>({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append("file", file);

      const res = await authFetch(
        `${API_HOST}contribution/${contributionUid}/course/banner`,
        {
          method: "POST",
          body: formData,
        },
      );
      if (!res.ok) {
        const errorData: any = await res.json().catch(() => ({}));
        throw new Error(errorData?.detail || "Failed to upload course banner");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["contribution", contributionUid],
      });
    },
  });
}

export function useUploadContentVideo(contributionUid: string) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<
    ContributionUploadResponse,
    Error,
    ContentVideoUploadParams
  >({
    mutationFn: async ({ file, content_name }) => {
      const formData = new FormData();
      formData.append("file", file);

      const res = await authFetch(
        `${API_HOST}contribution/${contributionUid}/content/video?content_name=${encodeURIComponent(content_name)}`,
        {
          method: "POST",
          body: formData,
        },
      );
      if (!res.ok) {
        const errorData: any = await res.json().catch(() => ({}));
        throw new Error(errorData?.detail || "Failed to upload content video");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["contribution", contributionUid],
      });
    },
  });
}

export function useUploadContentSubtitle(contributionUid: string) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<
    ContributionUploadResponse,
    Error,
    ContentSubtitleUploadParams
  >({
    mutationFn: async ({ file, content_name }) => {
      const formData = new FormData();
      formData.append("file", file);

      const res = await authFetch(
        `${API_HOST}contribution/${contributionUid}/content/subtitle?content_name=${encodeURIComponent(content_name)}`,
        {
          method: "POST",
          body: formData,
        },
      );
      if (!res.ok) {
        const errorData: any = await res.json().catch(() => ({}));
        throw new Error(
          errorData?.detail || "Failed to upload content subtitle",
        );
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["contribution", contributionUid],
      });
    },
  });
}

// ==================== CONTRIBUTION MAILING ADDRESS ====================
export function useUpdateContributionMailingAddress(contributionUid: string) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<
    { status: string; message: string; data: MailingAddressData },
    Error,
    MailingAddressData
  >({
    mutationFn: async (payload) => {
      const res = await authFetch(
        `${API_HOST}contribution/${contributionUid}/mailing_address`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );
      if (!res.ok) {
        const errorData: any = await res.json().catch(() => ({}));
        throw new Error(
          errorData?.detail || "Failed to update contribution mailing address",
        );
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["contribution-mailing-address", contributionUid],
      });
    },
  });
}

export function useContributionMailingAddress(contributionUid: string) {
  const authFetch = useAuthenticatedFetch();
  return useQuery<MailingAddressData | null, Error>({
    queryKey: ["contribution-mailing-address", contributionUid],
    enabled: !!contributionUid,
    queryFn: async () => {
      const res = await authFetch(
        `${API_HOST}contribution/${contributionUid}/mailing_address`
      );
      if (!res.ok) {
        if (res.status === 404) {
          return null;
        }
        const errorData: any = await res.json().catch(() => ({}));
        throw new Error(
          errorData?.detail || "Failed to fetch contribution mailing address",
        );
      }
      return res.json();
    },
  });
}

// ==================== CONTRIBUTION CONTRACT UPLOAD ====================
export function useUploadContractPDF(contributionUid: string) {
  const authFetch = useAuthenticatedFetch();
  const queryClient = useQueryClient();
  return useMutation<
    ContractUploadResponse,
    Error,
    { file: File; type: "unsigned" | "signed" }
  >({
    mutationFn: async ({ file, type }) => {
      const formData = new FormData();
      formData.append("file", file);

      const res = await authFetch(
        `${API_HOST}contribution/${contributionUid}/contract/upload?type=${type}`,
        {
          method: "POST",
          body: formData,
        },
      );
      if (!res.ok) {
        const errorData: any = await res.json().catch(() => ({}));
        throw new Error(errorData?.detail || "Failed to upload contract PDF");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["contribution", contributionUid],
      });
    },
  });
}