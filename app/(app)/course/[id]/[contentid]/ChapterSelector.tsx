"use client";

import { useState, useEffect, useRef } from "react";
import { Play, List, X } from "lucide-react";
import Link from "next/link";
import { twMerge } from "tailwind-merge";
import { motion, AnimatePresence, PanInfo } from "motion/react";
import type { CourseContent } from "@/hooks/useAPI";

interface ChapterSelectorProps {
  courseContents: CourseContent[];
  videoid: number;
  id: number;
}

const ChapterSelector = ({
  courseContents,
  videoid,
  id,
}: ChapterSelectorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  const availableChapters = courseContents.filter(
    (x) => x.status === "available",
  );

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleDragStart = () => {
    setIsDragging(true);
  };

  const handleDrag = (event: any, info: PanInfo) => {
    const offset = info.offset.y;

    // 根據拖拽距離提供視覺反饋
    if (offset > 50) {
      // 可以添加震動效果或其他反饋
      if (navigator.vibrate) {
        navigator.vibrate(10);
      }
    }
  };

  const handleDragEnd = (event: any, info: PanInfo) => {
    setIsDragging(false);
    const offset = info.offset.y;
    const velocity = info.velocity.y;

    // 如果向下拖拽超過100px，或者速度大於500px/s，則關閉模態框
    if (offset > 100 || velocity > 500) {
      handleClose();
    }
  };

  return (
    <>
      {/* Mobile Chapter Selector Button */}
      <motion.div
        className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 md:hidden"
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.5 }}
      >
        <motion.button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 rounded-full bg-blue-500 px-4 py-3 font-medium text-white shadow-lg hover:bg-blue-600"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <List className="size-5" />
          <span>章節列表</span>
        </motion.button>
      </motion.div>

      {/* Mobile Chapter Selector Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 z-50 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/50"
              onClick={handleClose}
            />

            {/* Modal Content */}
            <motion.div
              ref={modalRef}
              className="absolute right-0 bottom-0 left-0 max-h-[80vh] cursor-grab overflow-hidden rounded-t-2xl bg-white shadow-2xl active:cursor-grabbing dark:bg-gray-900"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={0.1}
              onDragStart={handleDragStart}
              onDrag={handleDrag}
              onDragEnd={handleDragEnd}
              style={{ touchAction: "none" }}
            >
              {/* Drag Handle */}
              <div className="flex justify-center py-3">
                <motion.div
                  className={twMerge(
                    "h-1 w-12 rounded-full transition-colors duration-200",
                    isDragging
                      ? "bg-blue-500 dark:bg-blue-400"
                      : "bg-gray-300 dark:bg-gray-600",
                  )}
                  animate={{
                    scale: isDragging ? 1.2 : 1,
                    opacity: isDragging ? 1 : 0.8,
                  }}
                  transition={{ duration: 0.2 }}
                />
              </div>

              <div className="flex items-center justify-between border-b border-gray-200 px-4 pb-4 dark:border-gray-700">
                <h3 className="text-lg font-semibold dark:text-white">
                  課程章節
                </h3>
                <button
                  onClick={handleClose}
                  className="rounded-full p-2 text-gray-500 transition-colors duration-200 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
                >
                  <X className="size-5" />
                </button>
              </div>

              <div className="max-h-[calc(80vh-120px)] overflow-y-auto p-4">
                <div className="space-y-2">
                  {availableChapters.map((chapter: any, index: number) => (
                    <Link
                      key={chapter.id}
                      href={`/course/${id}/${chapter.id}`}
                      onClick={handleClose}
                      className={twMerge(
                        "block rounded-xl border border-gray-100 p-4 transition-all duration-200 dark:border-gray-700",
                        chapter.id === videoid
                          ? "border-blue-500 bg-blue-50 dark:bg-blue-950/50"
                          : "hover:border-gray-200 hover:bg-gray-50 dark:hover:border-gray-600 dark:hover:bg-gray-800/50",
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={twMerge(
                            "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-medium",
                            chapter.id === videoid
                              ? "bg-blue-500 text-white"
                              : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
                          )}
                        >
                          {chapter.id === videoid ? (
                            <Play className="size-4" />
                          ) : (
                            <span>{index + 1}</span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4
                            className={twMerge(
                              "text-base leading-6 font-medium dark:text-white",
                              chapter.id === videoid
                                ? "text-blue-900 dark:text-blue-100"
                                : "",
                            )}
                          >
                            {chapter.title}
                          </h4>
                          {chapter.summary && (
                            <p className="mt-1 text-sm leading-5 text-gray-600 dark:text-gray-400">
                              {chapter.summary}
                            </p>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Chapter Selector */}
      <aside className="hidden md:block">
        <div className="sticky top-14 w-full">
          {/* Simple Card */}

          {/* Header Section */}
          <div className="-mt-4 border-b border-gray-200 py-4 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              課程章節
            </h3>
          </div>

          {/* Chapter List */}
          <div className="max-h-[70vh] overflow-y-auto py-4">
            <div className="space-y-1">
              {availableChapters.map((chapter: any, index: number) => {
                const isCurrentChapter = chapter.id === videoid;
                const isCompleted =
                  availableChapters.findIndex((ch) => ch.id === videoid) >
                  index;

                return (
                  <Link
                    key={chapter.id}
                    href={`/course/${id}/${chapter.id}`}
                    className={twMerge(
                      "flex items-start gap-3 rounded-lg p-3 transition-colors duration-200",
                      isCurrentChapter
                        ? "bg-blue-50 dark:bg-blue-950"
                        : "hover:bg-gray-100 dark:hover:bg-gray-800",
                    )}
                  >
                    {/* Status Indicator */}
                    <div
                      className={twMerge(
                        "flex size-6 items-center justify-center rounded-full text-sm font-medium",
                        isCurrentChapter
                          ? "bg-blue-500 text-white"
                          : isCompleted
                            ? "bg-green-500 text-white"
                            : "bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
                      )}
                    >
                      {isCurrentChapter ? (
                        <Play className="size-3" />
                      ) : (
                        <span>{index + 1}</span>
                      )}
                    </div>

                    {/* Chapter Content */}
                    <div className="min-w-0 flex-1">
                      <h4
                        className={twMerge(
                          "text-sm leading-5 font-medium",
                          isCurrentChapter
                            ? "text-blue-900 dark:text-blue-100"
                            : isCompleted
                              ? "text-green-800 dark:text-green-200"
                              : "text-gray-900 dark:text-white",
                        )}
                      >
                        {chapter.title}
                      </h4>
                      {chapter.summary && (
                        <p
                          className={twMerge(
                            "mt-1 text-xs leading-4",
                            isCurrentChapter
                              ? "text-blue-700 dark:text-blue-200"
                              : isCompleted
                                ? "text-green-600 dark:text-green-300"
                                : "text-gray-500 dark:text-gray-400",
                          )}
                        >
                          {chapter.summary}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default ChapterSelector;
