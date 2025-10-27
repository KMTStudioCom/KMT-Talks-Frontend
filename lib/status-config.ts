import {
  Clock,
  CheckCircle,
  XCircle,
  Loader as LoaderIcon,
  Info,
  Cloud,
  Download,
} from "lucide-react";

// 狀態配置
export const STATUS_CONFIG = {
  pending: {
    style:
      "bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-800",
    text: "待審核",
    description: "投稿內容正在等待審核，可提供通過或拒絕",
    icon: Clock,
    cardBorder: "border-l-yellow-500 dark:border-l-yellow-400",
  },
  approve: {
    style:
      "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-800",
    text: "已通過",
    description: "投稿已通過審核，可開始上傳檔案",
    icon: CheckCircle,
    cardBorder: "border-l-purple-500 dark:border-l-purple-400",
  },
  reject: {
    style:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800",
    text: "已拒絕",
    description: "投稿已被拒絕",
    icon: XCircle,
    cardBorder: "border-l-red-500 dark:border-l-red-400",
  },
  process_pending: {
    style:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800",
    text: "檔案等待處理",
    description: "檔案已提交，正在等待下載並上傳到 Cloudflare",
    icon: Download,
    cardBorder: "border-l-blue-500 dark:border-l-blue-400",
  },
  processing: {
    style:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800",
    text: "檔案處理中",
    description: "檔案正在下載並重新上傳到 Cloudflare",
    icon: Cloud,
    cardBorder: "border-l-blue-500 dark:border-l-blue-400",
  },
  release_pending: {
    style:
      "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-800",
    text: "待上架",
    description: "檔案已處理完成，課程已準備好但尚未上架",
    icon: Clock,
    cardBorder: "border-l-orange-500 dark:border-l-orange-400",
  },
  released: {
    style:
      "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800",
    text: "已上架",
    description: "課程已成功上架並對外開放",
    icon: CheckCircle,
    cardBorder: "border-l-green-500 dark:border-l-green-400",
  },
} as const;

export type StatusType = keyof typeof STATUS_CONFIG;

/**
 * 獲取狀態的 Badge 樣式和內容
 */
export const getStatusConfig = (status: string) => {
  return (
    STATUS_CONFIG[status as StatusType] || {
      style:
        "bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700",
      text: status,
      description: "未知狀態",
      icon: Info,
      cardBorder: "border-l-gray-400 dark:border-l-gray-500",
    }
  );
};
