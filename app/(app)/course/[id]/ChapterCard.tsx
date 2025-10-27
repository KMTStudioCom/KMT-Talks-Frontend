"use client";
import { motion } from "motion/react";
import Link from "next/link";
import { twMerge } from "tailwind-merge";

export default function ChapterCard({
  href = `/course/1/2`,
  imgSrc = "/images/course-placeholder.png",
  title = "第一章",
  description = "這段影片展示了一隻迷人的貓咪，牠在陽光下悠閒地打盹，還不時伸展著柔軟的身體，展現出牠優雅而慵懶的一面。影片中，貓咪那雙炯炯有神的大眼睛不時掃視著鏡頭，彷彿在與觀眾交流，實在是令人難以抗拒。牠的毛色在陽光下閃閃發亮，每一個動作都讓人感到無比的溫暖和治癒。不論你是不是貓奴，看完這段影片，你都會被牠的魅力深深吸引！",
  duration = 0,
  date = "1999-10-10T10:10:10.000000+00:00",
}) {
  function formatDuration(duration: number) {
    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);
    const seconds = Math.floor(duration % 60);

    const parts = [];
    if (hours > 0) parts.push(`${hours} 時`);
    if (minutes > 0) parts.push(`${minutes} 分`);
    if (seconds > 0) parts.push(`${seconds} 秒`);

    return parts.join(" ");
  }

  function formatDate(dateString: string) {
    const date = new Date(dateString);
    if (date.getFullYear()) {
      return `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日`;
    } else {
      return `未知`;
    }
  }

  return (
    <motion.div
      whileHover={{ scale: 1.025 }}
      transition={{ duration: 0.3 }}
      whileTap={{ scale: 0.95 }}
      className="max-w-full shrink-0 snap-start [.scroll-on-mobile>&]:w-[75vw]"
    >
      <Link
        href={href}
        className={twMerge(
          "grid grid-cols-1 gap-3 p-3 md:grid-cols-3 md:gap-6 md:p-6",
          "bg-surface-1 hover:bg-surface-2 overflow-hidden rounded-xl",
          "shadow-md shadow-slate-300/50 hover:shadow-lg dark:shadow-slate-900/10",
          "transition-all duration-300",
          "border border-white/2.5",
        )}
      >
        <img src={imgSrc} alt="" className="aspect-video w-full rounded-md" />
        <div className="flex flex-col justify-between gap-4 md:col-span-2">
          <div>
            <h3 className="mb-1 text-lg font-semibold md:mb-2 md:text-xl">
              {title}
            </h3>
            <p className="text-sm text-gray-700 md:text-base dark:text-gray-300">
              {description}
            </p>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-3 text-xs md:text-sm">
            <div>
              <p className="text-gray-500 dark:text-gray-400">發布日期</p>
              <p className="text-sm font-medium text-gray-700 md:text-base dark:text-gray-300">
                {formatDate(date)}
              </p>
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400">時長</p>
              <p className="text-sm font-medium text-gray-700 md:text-base dark:text-gray-300">
                {formatDuration(duration)}
              </p>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
