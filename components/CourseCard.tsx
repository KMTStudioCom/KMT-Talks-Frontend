"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";

export default function CourseCard({
  href,
  src = "/images/course-placeholder.png",
  id = 1,
  title = "陽光下的慵懶小貓：溫暖治癒的萌系日常",
  description = "咪咪講師",
  badge,
}: {
  href?: string;
  src?: string;
  id: string | number;
  title: string;
  description: string;
  badge?: {
    text: string;
    variant?: "default" | "destructive" | "outline" | "secondary";
  };
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.025 }}
      transition={{ duration: 0.3 }}
      whileTap={{ scale: 0.95 }}
      className="shadow-simple bg-surface-1 hover:bg-surface-2 group relative block max-w-full shrink-0 snap-start overflow-hidden rounded-2xl leading-6 transition-colors duration-300 [.scroll-on-mobile>&]:w-[75vw]"
    >
      <Link href={href ?? `/course/${id}`}>
        <div className="relative aspect-video w-full overflow-hidden rounded-t-2xl">
          <img
            src={src ?? "/images/course-placeholder.png"}
            alt={title}
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "/images/course-placeholder.png";
            }}
            loading="lazy"
            className="aspect-video w-full rounded-t-2xl bg-gray-300/75 object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {badge && (
            <Badge
              variant={badge.variant || "secondary"}
              className="absolute top-2 right-2 text-xs"
            >
              {badge.text}
            </Badge>
          )}
        </div>
        <div className="z-10 rounded-b-2xl p-4 pt-3">
          <h3 className="mb-1 line-clamp-1 font-semibold text-gray-800 dark:text-white/90">
            {title}
          </h3>
          <p className="line-clamp-2 text-sm text-gray-600 dark:text-white/50">
            {description}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
