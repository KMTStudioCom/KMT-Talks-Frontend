"use client";
import { motion } from "motion/react";
import { OctagonX } from "lucide-react";
export default function Error({
  title = "發生錯誤",
  message = "哎呀！發生了一些錯誤，請稍後再試。",
}) {
  return (
    <motion.div
      className="flex w-full flex-col items-center justify-center py-20"
      initial={{ y: 10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <OctagonX size={64} className="text-red-700 dark:text-red-400" />
      <div className="mb-2 mt-4 text-2xl font-semibold text-red-700 dark:text-red-300">
        {title}
      </div>
      <div className="text-center text-lg text-red-600 dark:text-red-200">
        {message}
      </div>
    </motion.div>
  );
}
