import { useState, useCallback, ChangeEvent, DragEvent } from "react";
import { useUploadGroupImage } from "@/hooks/useAPI";

export interface UploadState {
  status: "idle" | "uploading" | "success" | "error";
  error?: string;
}

export interface UseImageUploadProps {
  groupId: number | string;
  onUploadSuccess: (url: string) => void;
  maxFileSize?: number;
  acceptedFileTypes?: string[];
}

export interface UseImageUploadReturn {
  uploadState: UploadState;
  isDragging: boolean;
  handleFileSelect: (event: ChangeEvent<HTMLInputElement>) => Promise<void>;
  handleDragEnter: (e: DragEvent<HTMLDivElement>) => void;
  handleDragOver: (e: DragEvent<HTMLDivElement>) => void;
  handleDragLeave: (e: DragEvent<HTMLDivElement>) => void;
  handleDrop: (e: DragEvent<HTMLDivElement>) => Promise<void>;
  setIsDragging: (value: boolean) => void;
  clearError: () => void;
}

/**
 * 圖片上傳自定義 Hook
 * 分離 UI 與上傳邏輯，提供完整的拖曳和檔案選擇功能
 */
export function useImageUpload({
  groupId,
  onUploadSuccess,
  maxFileSize = 20 * 1024 * 1024,
  acceptedFileTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"],
}: UseImageUploadProps): UseImageUploadReturn {
  const uploadMutation = useUploadGroupImage(Number(groupId));
  const [uploadState, setUploadState] = useState<UploadState>({
    status: "idle",
  });
  const [isDragging, setIsDragging] = useState(false);

  /**
   * 驗證檔案是否有效
   */
  const validateFile = useCallback(
    (file: File): { valid: boolean; error?: string } => {
      // 檢查檔案類型
      if (!acceptedFileTypes.includes(file.type)) {
        return {
          valid: false,
          error: `不支援的檔案類型。請使用 ${acceptedFileTypes.map((type) => type.split("/")[1]).join(", ")}`,
        };
      }

      // 檢查檔案大小
      if (file.size > maxFileSize) {
        return {
          valid: false,
          error: `檔案太大。最大允許大小為 ${maxFileSize / (1024 * 1024)}MB`,
        };
      }

      return { valid: true };
    },
    [acceptedFileTypes, maxFileSize],
  );

  /**
   * 處理檔案上傳
   */
  const handleFileUpload = useCallback(
    async (file: File) => {
      const validation = validateFile(file);
      if (!validation.valid) {
        setUploadState({ status: "error", error: validation.error });
        return;
      }

      setUploadState({ status: "uploading" });

      uploadMutation.mutate(
        { file },
        {
          onSuccess: (data) => {
            // @ts-ignore – API returns image_uri on success
            const imageUrl = (data as any).image_uri;
            onUploadSuccess(imageUrl);
            setUploadState({ status: "success" });
          },
          onError: (error) => {
            setUploadState({
              status: "error",
              error: "上傳失敗，請重試",
            });
          },
        },
      );
    },
    [uploadMutation, onUploadSuccess, validateFile],
  );

  /**
   * 處理檔案選擇
   */
  const handleFileSelect = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      await handleFileUpload(file);

      // 重置 input value，允許重複選擇相同檔案
      event.target.value = "";
    },
    [handleFileUpload],
  );

  /**
   * 處理拖曳事件
   */
  const handleDragEnter = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    // 檢查是否真的離開了容器（避免子元素觸發）
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback(
    async (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      const file = files[0];
      if (!file) return;

      await handleFileUpload(file);
    },
    [handleFileUpload],
  );

  /**
   * 清除錯誤狀態
   */
  const clearError = useCallback(() => {
    setUploadState({ status: "idle" });
  }, []);

  return {
    uploadState,
    isDragging,
    handleFileSelect,
    handleDragEnter,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    setIsDragging,
    clearError,
  };
}
