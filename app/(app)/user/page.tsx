"use client";
import { LogOut, LayoutPanelLeft, Receipt, ChevronDown } from "lucide-react";
import { useActivityHistory } from "@/hooks/useAPI";
import Link from "next/link";
import { motion } from "motion/react";
import UserName from "@/components/UserName";
import UserAvatar from "@/components/UserAvatar";
import useJWT from "@/hooks/useJWT";
import Login from "@/components/Login";
import Loader from "@/components/Loader";
import { getColorFromUid } from "@/lib/utils";
import { useState } from "react";

export default function Page() {
  const { jwtData } = useJWT();
  const { data: activityHistory, isPending: isActivityHistoryPending } =
    useActivityHistory({ enabled: !!jwtData });
  const [showAllHistory, setShowAllHistory] = useState(false);

  // 根據用戶 UID 獲取固定顏色
  const userColor = jwtData ? getColorFromUid(jwtData.uid) : "#db2777";

  // 決定要顯示的活動歷史數量
  const displayedHistory = showAllHistory
    ? activityHistory
    : activityHistory?.slice(0, 3);
  return jwtData ? (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="shadow-simple bg-surface-1 mx-auto max-w-[min(512px,95vw)] rounded-3xl"
      style={
        {
          "--user-color": userColor,
        } as React.CSSProperties
      }
    >
      <div className="bg-sprinkles flex flex-col items-center justify-start gap-2 rounded-t-3xl bg-[var(--user-color)] p-6">
        <div className="flex size-16 items-center justify-center rounded-full bg-white text-purple-400 dark:bg-gray-800 dark:text-purple-300">
          <UserAvatar />
        </div>
        <div className="flex-1 text-2xl font-semibold tracking-wide text-white/95 drop-shadow-sm drop-shadow-black/20">
          <UserName />
        </div>
        <div className="rounded-full bg-black/20 px-3 py-1 text-xs font-semibold text-white/80 backdrop-blur-xs">
          KMT Studio 會員
        </div>
      </div>
      <div className="p-4">
        <div className="mb-2 text-sm font-semibold text-[var(--user-color)]/80 dark:text-[var(--user-color)]/70">
          近期觀看
        </div>
        <div className="flex flex-col gap-2">
          {isActivityHistoryPending && <Loader />}
          {displayedHistory &&
            displayedHistory?.length > 0 &&
            displayedHistory.map((item) => (
              <Link
                className="flex flex-col gap-2 rounded-2xl border border-slate-200/50 p-3 transition-all duration-300 hover:bg-[var(--user-color)]/10 active:bg-[var(--user-color)]/20 sm:flex-row sm:gap-4 dark:border-slate-700/50 dark:bg-gray-800 dark:hover:bg-[var(--user-color)]/20 dark:active:bg-[var(--user-color)]/30"
                href={`/course/${item.course_id}/${item.last_view_content_info.content_id}`}
                key={item.last_view_at}
              >
                <img
                  src={item.banner_uri}
                  alt="課程"
                  className="aspect-video w-full shrink-0 rounded-lg object-cover sm:h-[84px] sm:w-[140px]"
                />
                <div className="flex w-full max-w-full flex-col overflow-hidden break-words">
                  <div className="line-clamp-2 font-semibold text-slate-800 dark:text-slate-100">
                    {item.last_view_content_info.title}
                  </div>
                  <div className="line-clamp-3 text-sm text-slate-600 dark:text-slate-300">
                    {item.name}
                  </div>
                  <div className="grow" />
                  <div className="text-right text-xs text-[var(--user-color)]/80 dark:text-[color-mix(in_lab,var(--user-color),white_50%)]">
                    繼續學習 →
                  </div>
                </div>
              </Link>
            ))}
          {!isActivityHistoryPending && !activityHistory?.length && (
            <div className="p-3 text-center text-sm text-[var(--user-color)] dark:text-[var(--user-color)]/80">
              您尚未觀看任何課程
            </div>
          )}
          {!isActivityHistoryPending &&
            activityHistory &&
            activityHistory.length > 3 &&
            !showAllHistory && (
              <button
                onClick={() => setShowAllHistory(true)}
                className="mt-2 flex cursor-pointer items-center justify-center gap-1 rounded-2xl bg-[var(--user-color)]/5 p-1 text-center text-sm font-medium text-[var(--user-color)] transition-all duration-300 hover:bg-[var(--user-color)]/10 active:bg-[var(--user-color)]/20 dark:text-[color-mix(in_lab,var(--user-color),white_50%)]"
              >
                檢視更多 <ChevronDown size={16} />
              </button>
            )}
        </div>
        <div className="mt-4 mb-2 text-sm font-semibold text-[var(--user-color)]/80 dark:text-slate-400">
          動作
        </div>
        <div className="flex flex-col gap-1">
          {jwtData.global_roles.includes("GLOBAL_ADMIN") && (
            <Link
              className="flex items-center gap-6 rounded-[16px] border border-gray-200/50 bg-gray-50 p-4 transition-all duration-300 hover:bg-gray-100 active:bg-gray-200 dark:border-gray-900 dark:bg-gray-800/50 dark:hover:bg-gray-800 dark:active:bg-gray-700"
              href={"/dashboard"}
            >
              <LayoutPanelLeft className="text-gray-500 dark:text-gray-400" />
              <div>
                <div className="font-semibold text-gray-600 dark:text-gray-300">
                  主控版
                </div>
                <div className="text-sm text-gray-400 dark:text-gray-500">
                  查看並管理課程、頻道、分析等內容。
                </div>
              </div>
            </Link>
          )}
          <Link
            className="flex items-center gap-6 rounded-[16px] border border-blue-200/50 bg-blue-50 p-4 transition-all duration-300 hover:bg-blue-100 active:bg-blue-200 dark:border-blue-900/10 dark:bg-blue-800/10 dark:hover:bg-blue-800/20 dark:active:bg-blue-700/30"
            href={"/user/transactions"}
          >
            <Receipt className="text-blue-500 dark:text-blue-400" />
            <div>
              <div className="font-semibold text-blue-600 dark:text-blue-300">
                交易紀錄
              </div>
              <div className="text-sm text-blue-400 dark:text-blue-500">
                查看您的付款與訂單紀錄。
              </div>
            </div>
          </Link>
          <Link
            className="flex items-center gap-6 rounded-[16px] border border-red-200/50 bg-red-50 p-4 transition-all duration-300 hover:bg-red-100 active:bg-red-200 dark:border-red-900/10 dark:bg-red-800/10 dark:hover:bg-red-800/20 dark:active:bg-red-700/30"
            href={"/logout"}
          >
            <LogOut className="text-red-500 dark:text-red-400" />
            <div>
              <div className="font-semibold text-red-600 dark:text-red-300">
                登出
              </div>
              <div className="text-sm text-red-400 dark:text-red-400/50">
                點選此處登出您的帳戶
              </div>
            </div>
          </Link>
        </div>
      </div>
    </motion.div>
  ) : (
    <Login />
  );
}
