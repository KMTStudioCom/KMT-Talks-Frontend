"use client";
import { Course } from "@/hooks/useAPI";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { LoaderCircle, Search } from "lucide-react";
import { useEffect, useState, useMemo, useRef } from "react";

interface CourseSelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCourses?: number[];
  onSelect: (course: Course) => void;
}

export default function CourseSelector({
  open,
  onOpenChange,
  selectedCourses = [],
  onSelect,
}: CourseSelectorProps) {
  const API_HOST = process.env.NEXT_PUBLIC_API_HOST as string;
  const [keyword, setKeyword] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  useEffect(() => {
    if (open) {
      setKeyword("");
      setCourses([]);
      setStatus("idle");
    }
  }, [open]);

  const fetchResults = useMemo(
    () => async () => {
      if (keyword === "") {
        setStatus("idle");
        return;
      }

      setCourses([]);
      setStatus("loading");

      try {
        const response = await fetch(
          `${API_HOST}course/search/${encodeURIComponent(keyword)}?page=1&items_per_page=10&query=${encodeURIComponent(keyword)}`,
        );
        const data = (await response.json()) as {
          data: Course[];
          count?: number;
        };
        setCourses(data.data ?? []);
        setStatus("success");
      } catch (error) {
        console.error("Search failed:", error);
        setCourses([]);
        setStatus("error");
      }
    },
    [keyword, API_HOST],
  );

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (keyword) {
        fetchResults();
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [keyword, fetchResults]);

  const renderContent = () => {
    if (status === "loading") {
      return (
        <div className="flex h-[60vh] items-center justify-center">
          <LoaderCircle size={32} className="animate-spin opacity-50" />
        </div>
      );
    }

    if (status === "success" && courses.length > 0) {
      return (
        <div className="h-[60vh] space-y-2 p-2">
          {courses.map((course) => (
            <button
              key={course.id}
              className="w-full disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() => {
                onSelect(course);
                onOpenChange(false);
              }}
              disabled={selectedCourses.includes(course.id)}
            >
              <div className="flex w-full items-center gap-4 rounded-lg p-4 text-left hover:bg-gray-50 disabled:opacity-50 dark:hover:bg-white/5">
                {course.banner_uri && (
                  <img
                    src={course.banner_uri}
                    alt={course.name}
                    className="h-12 w-12 rounded-lg object-cover"
                  />
                )}
                <div>
                  <div className="font-medium">{course.name}</div>
                  <div className="text-sm text-gray-500">
                    {course.description}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      );
    }

    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-2">
        <Search className="opacity-50" size={32} />
        {keyword === "" ? (
          <p className="text-center opacity-50">請輸入關鍵字</p>
        ) : (
          <p className="text-center opacity-50">查無結果，請改用其他關鍵字</p>
        )}
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg gap-0 p-0">
        <DialogTitle className="border-b border-gray-100 px-3 py-3.5 dark:border-white/5">
          選擇課程
        </DialogTitle>
        <div className="flex items-center gap-4 border-b border-dashed border-gray-100 px-4 pl-3 dark:border-white/5">
          <Search className="opacity-50" size={24} />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜尋課程⋯"
            className="w-full bg-transparent py-3 text-xl text-gray-600 placeholder:text-gray-400 focus:outline-hidden dark:text-gray-400 dark:placeholder:text-gray-400"
            ref={inputRef}
          />
        </div>
        <div className="max-h-[60vh] overflow-y-auto">{renderContent()}</div>
      </DialogContent>
    </Dialog>
  );
}
