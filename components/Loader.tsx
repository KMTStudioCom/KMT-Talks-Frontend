"use client";
import { LoaderCircle } from "lucide-react";
import LoadingDots from "@/components/LoadingDots";

const loadingMessages = [
  "正在從資料庫抓取資料",
  "快好了，請稍候",
  "努力載入中",
  "準備就緒中",
  "正在處理您的請求",
  "魔法正在發生",
  "即將完成",
  "正在為您準備最佳體驗",
  "系統正在努力運作中",
  "請稍待片刻，精彩即將呈現",
  "資料傳輸中，請保持耐心",
  "最後的調整中",
  "正在準備個人化的學習體驗",
  "系統正在準備您的學習資料",
  "正在為您打開知識之門",
  "正在幫你泡一杯知識拿鐵",
  "正在搬運知識，資料有點重",
  "資訊上菜中，請稍候",
  "正在開啟腦袋吸收模式",
  "內容準備中，先伸個懶腰也不錯",
  "專業知識裝載中，請稍候片刻",
  "正在為您節省搜尋時間",
  "正準備所需資源",
  "正在尋找最佳學習路徑",
  "準備好，一起高效啟動學習模式",
  "資料同步中",
  "馬上開始，讓學習成為日常的一部分",
  "進度同步中，感謝您的耐心",
];

export default function Loader() {
  const currentMessage =
    loadingMessages[
      Math.floor(new Date().getMinutes()) % loadingMessages.length
    ];

  return (
    <div className="flex w-full flex-col items-center justify-center gap-4 py-20">
      <LoaderCircle
        size={32}
        className="animate-spin text-gray-600 duration-500 dark:text-gray-400"
      />
      <div className="text-sm text-gray-600 dark:text-gray-400">
        {currentMessage}
        <LoadingDots />
      </div>
    </div>
  );
}
