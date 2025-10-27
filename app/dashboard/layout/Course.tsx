"use client";
import { useCourseInfo } from "@/hooks/useAPI";
import { Button } from "@/components/ui/button";
import { GripVertical, X } from "lucide-react";
import { Reorder } from "motion/react";

interface CourseItemProps {
  courseId: number;
  onRemove?: () => void;
  showGripHandle?: boolean;
}

export default function CourseItem({
  courseId,
  onRemove,
  showGripHandle = true,
}: CourseItemProps) {
  const { data: course } = useCourseInfo(courseId);
  const Component = showGripHandle ? Reorder.Item : "div";

  return (
    <Component
      value={courseId}
      className="group relative flex items-center gap-2 rounded-lg bg-gray-50 p-2 dark:bg-white/5"
    >
      {showGripHandle && (
        <div className="absolute left-2 opacity-50 transition-opacity group-hover:opacity-100">
          <GripVertical size={16} />
        </div>
      )}
      <div
        className={`flex flex-1 items-center gap-3 ${showGripHandle ? "ml-8" : ""}`}
      >
        {course?.banner_uri ? (
          <img
            src={course.banner_uri}
            alt={course.name}
            className="aspect-video h-12 rounded-sm object-cover"
          />
        ) : (
          <div className="aspect-video h-12 animate-pulse rounded-sm bg-gray-300/75" />
        )}
        <div className="flex-1">
          <div className="font-medium">{course?.name || `讀取中⋯`}</div>
          <div className="text-sm text-gray-500">{course?.description}</div>
        </div>
        {onRemove && (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 shrink-0"
            onClick={onRemove}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
    </Component>
  );
}
