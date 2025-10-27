"use client";
import React from "react";
import Link from "next/link";
import { twMerge } from "tailwind-merge";
import usePermissions, { type AdminFeature } from "@/hooks/usePermissions";
import { Slot } from "@radix-ui/react-slot";
import Loader from "@/components/Loader";

import {
  useViewStats,
  useCourseViewRank,
  useContentViewRank,
} from "@/hooks/useAPI";

export default function Page() {
  const { getAccessibleFeatures } = usePermissions();
  const [range, setRange] = React.useState<"week" | "month" | "year">("week");
  const { data: stats } = useViewStats(range);
  const { data: courseRank } = useCourseViewRank(5, range);
  const { data: contentRank } = useContentViewRank(5, range);
  const accessibleFeatures = getAccessibleFeatures();

  return (
    <div className="flex flex-col gap-3">
      <div className="text-xl font-semibold md:text-2xl">主控板</div>
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
        {/* 動態生成管理選項卡片 */}
        {accessibleFeatures.map((feature) => (
          <LinkCard key={feature.key} feature={feature} />
        ))}
      </div>

      <div className="flex items-center justify-between">
        <div className="text-md font-semibold md:text-xl">統計</div>
        <div className="flex gap-2 text-sm">
          {(["week", "month", "year"] as const).map((r) => (
            <button
              key={r}
              className={twMerge(
                "rounded-sm px-2 py-1 transition-colors",
                range === r
                  ? "bg-blue-600 text-white dark:bg-blue-500"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600",
              )}
              onClick={() => setRange(r)}
            >
              {r === "week" ? "一週" : r === "month" ? "一個月" : "一年"}
            </button>
          ))}
        </div>
      </div>
      <div className="relative flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {/* 顯示本週總觀看時間 */}
          {stats && stats.data ? (
            <StatCard
              title="總觀看"
              value={(
                stats.data.reduce((acc, cur) => acc + cur.minutes, 0) / 60
              ).toFixed(1)}
              unit="小時"
            />
          ) : (
            <StatCard title="本週總觀看" value="-" unit="小時" />
          )}
          {/* <StatCard title="本週上線會員" value="1,234" unit="人" />
          <StatCard title="本週新增會員" value="156" unit="人" />
          <StatCard title="會員總數" value="12,385" unit="人" />
          <StatCard title="本週平均觀看時間" value="2.5" unit="小時" />
          <StatCard title="本週活躍會員比例" value="68" unit="%" />
          <StatCard title="完課率" value="73" unit="%" />
          <StatCard title="最受歡迎類別" value="程式設計" /> */}
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <DashBoardCard>
            <div className="mb-3 font-semibold tracking-wide text-gray-700 md:text-xl dark:text-gray-300">
              熱門課程
            </div>
            <div className="flex flex-col gap-4">
              {courseRank?.data?.length ? (
                courseRank.data.map((c) => (
                  <div key={c.course_id} className="w-full">
                    <div className="font-semibold">{c.name}</div>
                    <div className="opacity-50">{c.total_minutes} 分鐘觀看</div>
                  </div>
                ))
              ) : courseRank?.data?.length === 0 ? (
                <div className="flex h-full items-center justify-center">
                  <div className="text-gray-500">沒有資料</div>
                </div>
              ) : (
                <Loader />
              )}
            </div>
          </DashBoardCard>
          <DashBoardCard>
            <div className="mb-3 font-semibold tracking-wide text-gray-700 md:text-xl dark:text-gray-300">
              熱門影片
            </div>
            <div className="flex flex-col gap-4">
              {contentRank?.data?.length ? (
                contentRank.data.map((c) => (
                  <div key={c.content_id} className="w-full">
                    <div className="font-semibold">
                      {c.title ?? c.name ?? c.content_id}
                    </div>
                    <div className="opacity-50">{c.total_minutes} 分鐘觀看</div>
                  </div>
                ))
              ) : contentRank?.data?.length === 0 ? (
                <div className="flex h-full items-center justify-center">
                  <div className="text-gray-500">沒有資料</div>
                </div>
              ) : (
                <Loader />
              )}
            </div>
          </DashBoardCard>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  unit,
}: {
  title: string;
  value: string;
  unit?: string;
}) {
  return (
    <DashBoardCard>
      <div className="text-2xl sm:text-3xl">
        {value}
        {unit && (
          <span className="text-base opacity-50 sm:text-lg">{unit}</span>
        )}
      </div>
      <div className="text-sm opacity-50 sm:text-base">{title}</div>
    </DashBoardCard>
  );
}

function LinkCard({ feature }: { feature: AdminFeature }) {
  return (
    <DashBoardCard
      className="group transition-all hover:border-blue-500/40 dark:hover:border-blue-700/60"
      asChild
    >
      <Link href={feature.href}>
        <div className="flex gap-2 md:items-start md:gap-3">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 transition-colors group-hover:bg-blue-100 sm:size-10 md:size-12 dark:bg-gray-700/50 dark:group-hover:bg-blue-700/50">
            <feature.icon className="size-4 text-gray-600 transition-colors group-hover:text-blue-600 sm:size-6 md:size-7 dark:text-gray-400 dark:group-hover:text-blue-400" />
          </div>
          <div className="flex flex-col">
            <div className="text-sm font-semibold text-gray-900 transition-colors group-hover:text-blue-600 md:text-lg dark:text-white/90 dark:group-hover:text-blue-400">
              {feature.title}
            </div>
            {feature.description && (
              <div className="text-xs text-gray-500 md:text-sm dark:text-white/50">
                {feature.description}
              </div>
            )}
          </div>
        </div>
      </Link>
    </DashBoardCard>
  );
}

function DashBoardCard({
  children,
  className,
  asChild = false,
}: {
  children: React.ReactNode;
  className?: string;
  asChild?: boolean;
}) {
  const Comp = asChild ? Slot : "div";
  return (
    <Comp
      className={twMerge(
        "rounded-xl border border-gray-500/10 bg-linear-to-b from-white to-white/50 p-2 shadow-md shadow-black/5 sm:p-4 dark:border-gray-700/30 dark:from-white/5 dark:to-white/2.5",
        className,
      )}
    >
      {children}
    </Comp>
  );
}
