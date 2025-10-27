"use client";

import { useRef, useCallback, useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Pencil, Upload, AlertCircle, Loader } from "lucide-react";
import { useImageUpload } from "@/hooks/useImageUpload";
import { cn } from "@/lib/utils";
interface ImageInputProps {
  groupId: number | string;
  url: string | null;
  setUrl: (value: string) => void;
  maxFileSize?: number; // in bytes, default 10MB
  acceptedFileTypes?: string[];
  aspectRatio?: "16:9" | "1:1"; // 16:9 for banners, 1:1 for avatars
  size?: "default" | "avatar"; // avatar size limits height to h-16
}

export default function ImageInput({
  groupId,
  url,
  setUrl,
  maxFileSize = 20 * 1024 * 1024, // 預設 20MB
  acceptedFileTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"],
  aspectRatio = "16:9",
  size = "default",
}: ImageInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);

  // 使用自定義 hook 管理上傳邏輯
  const {
    uploadState,
    isDragging,
    handleFileSelect,
    handleDragEnter,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    clearError,
  } = useImageUpload({
    groupId,
    onUploadSuccess: (newUrl) => {
      setImageLoaded(false);
      setImageLoading(true);
      setUrl(newUrl);
    },
    maxFileSize,
    acceptedFileTypes,
  });

  // 監聽 URL 變化，重置載入狀態
  useEffect(() => {
    if (!url) {
      setImageLoaded(false);
      setImageLoading(false);
    }
  }, [url]);

  /**
   * 觸發檔案選擇對話框
   */
  const triggerFileInput = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  /**
   * 清除錯誤狀態
   */
  const handleClearError = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      clearError();
    },
    [clearError],
  );

  /**
   * 處理圖片載入完成
   */
  const handleImageLoad = useCallback(() => {
    setImageLoaded(true);
    setImageLoading(false);
  }, []);

  /**
   * 處理圖片載入錯誤
   */
  const handleImageError = useCallback(() => {
    setImageLoaded(false);
    setImageLoading(false);
  }, []);

  return (
    <div className="relative w-full">
      {/* 隱藏的檔案輸入 */}
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept={acceptedFileTypes.join(",")}
        onChange={handleFileSelect}
      />

      {/* 主要容器 - 根據比例和尺寸調整 */}
      <motion.div
        className={cn(
          "relative cursor-pointer overflow-hidden rounded-lg transition-colors",
          size === "avatar"
            ? "size-48" // 頭貼尺寸固定為 h-16 w-16
            : "aspect-video w-full", // 其他情況全寬
          url
            ? "border-2 border-solid border-transparent hover:border-gray-300 dark:hover:border-gray-600"
            : "border-2 border-dashed border-gray-300 bg-gray-50 hover:border-gray-400 dark:border-gray-600 dark:bg-gray-800",
        )}
        style={size === "default" ? { aspectRatio } : undefined}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerFileInput}
        animate={{
          scale: isDragging ? 1.02 : 1,
          borderColor: isDragging
            ? "#3b82f6"
            : uploadState.status === "error"
              ? "#ef4444"
              : url
                ? "transparent"
                : "#d1d5db",
        }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 20,
        }}
      >
        {/* 背景圖片 */}
        <AnimatePresence mode="wait">
          {url && uploadState.status !== "error" && imageLoaded && (
            <motion.img
              key={url}
              src={url}
              alt="Uploaded image"
              className="absolute inset-0 h-full w-full object-cover"
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{
                opacity: { duration: 0.3, ease: "easeInOut" },
                scale: { duration: 0.3, ease: "easeInOut" },
              }}
              onLoad={handleImageLoad}
              onError={handleImageError}
            />
          )}
        </AnimatePresence>

        {/* 隱藏的圖片預載入 */}
        {url && uploadState.status !== "error" && !imageLoaded && (
          <img
            src={url}
            alt="Hidden preload"
            className="hidden"
            onLoad={handleImageLoad}
            onError={handleImageError}
          />
        )}

        {/* 拖曳時的覆蓋層 */}
        <AnimatePresence>
          {isDragging && (
            <motion.div
              className="bg-opacity-10 absolute inset-0 flex items-center justify-center bg-blue-500 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <motion.div
                className="flex flex-col items-center gap-2 text-blue-600 dark:text-blue-400"
                initial={{ scale: 0.8, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.8, y: 10 }}
                transition={{
                  type: "spring",
                  stiffness: 400,
                  damping: 25,
                }}
              >
                <Upload className="h-8 w-8" />
                <span className="text-sm font-medium">拖曳圖片到這裡上傳</span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 上傳中狀態 */}
        <AnimatePresence>
          {(uploadState.status === "uploading" || imageLoading) && (
            <motion.div
              className="bg-opacity-50 absolute inset-0 flex items-center justify-center bg-black backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="flex flex-col items-center gap-3 text-white"
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 20,
                }}
              >
                <Loader className="h-8 w-8 animate-spin" />
                <span className="text-sm font-medium">
                  {uploadState.status === "uploading" ? "上傳中" : "載入中"}
                </span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 錯誤狀態 */}
        <AnimatePresence>
          {uploadState.status === "error" && (
            <motion.div
              className="bg-opacity-10 absolute inset-0 flex items-center justify-center bg-red-500 backdrop-blur-sm"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 20,
              }}
            >
              <motion.div
                className="flex flex-col items-center gap-2 text-red-50"
                initial={{ y: 10 }}
                animate={{ y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <AlertCircle className="h-8 w-8" />
                <span className="text-sm font-medium">{uploadState.error}</span>
                <motion.button
                  className="mt-2 rounded-md bg-red-600 px-3 py-1 text-xs text-white hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-700"
                  onClick={handleClearError}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  重試
                </motion.button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 編輯按鈕 */}
        <motion.button
          className={cn(
            "bg-opacity-90 hover:bg-opacity-100 dark:bg-opacity-90 absolute top-2 right-2 z-10 flex cursor-pointer items-center justify-center rounded-full bg-white shadow-lg backdrop-blur-sm dark:bg-gray-800",
            size === "avatar" ? "size-6" : "size-8",
          )}
          onClick={(e) => {
            e.stopPropagation();
            triggerFileInput();
          }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Pencil
            className={cn(
              "text-gray-700 dark:text-gray-300",
              size === "avatar" ? "size-3" : "size-4",
            )}
          />
        </motion.button>

        {/* 空狀態提示 */}
        {!url &&
          uploadState.status === "idle" &&
          !isDragging &&
          !imageLoading && (
            <div className="flex h-full items-center justify-center">
              <div
                className={cn(
                  "flex flex-col items-center gap-2 text-gray-500 dark:text-gray-400",
                  size === "avatar" && "scale-75",
                )}
              >
                <Upload className="h-12 w-12 opacity-50" />
                {size === "default" && (
                  <>
                    <span className="text-sm font-medium">
                      點擊或拖曳圖片到這裡上傳
                    </span>
                    <span className="text-xs opacity-75">
                      支援{" "}
                      {acceptedFileTypes
                        .map((type) => type.split("/")[1])
                        .join(", ")}
                    </span>
                  </>
                )}
                {size === "avatar" && (
                  <span className="text-sm font-medium">上傳頭貼</span>
                )}
              </div>
            </div>
          )}
      </motion.div>
    </div>
  );
}
