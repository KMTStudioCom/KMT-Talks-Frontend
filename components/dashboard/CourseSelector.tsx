"use client";
import { Course, useCourseInfo, useSearchCourses } from "@/hooks/useAPI"; // Use useCourseInfo and useSearchCourses
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoaderCircle, Search, XCircle, ChevronDown } from "lucide-react";
import { useEffect, useState, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";

interface CourseSelectorProps {
  value?: number | null; // Course ID
  onChange: (value: number | null) => void;
  placeholder?: string;
  disabled?: boolean;
}

export default function CourseSelector({
  value,
  onChange,
  placeholder = "選擇目標課程",
  disabled = false,
}: CourseSelectorProps) {
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Fetch current course data if value exists
  const { data: currentCourse, isLoading: isLoadingCurrent } = useCourseInfo(
    value ?? 0,
    { enabled: !!value },
  );

  // Fetch search results
  const {
    data: searchResult,
    isLoading: isLoadingSearch,
    refetch: refetchSearch,
  } = useSearchCourses(keyword, 1, 10, { enabled: open && keyword !== "", includeDisabled: false });

  const courses = searchResult?.data ?? [];
  const isLoading = isLoadingSearch; // Only search loading matters here

  // Refetch when keyword changes (debounced)
  useEffect(() => {
    const handler = setTimeout(() => {
      if (open && keyword) {
        refetchSearch();
      }
    }, 500);
    return () => clearTimeout(handler);
  }, [keyword, open, refetchSearch]);

  // Focus input when popover opens
  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
      // Reset keyword on open
      setKeyword("");
    }
  }, [open]);

  const handleSelect = (course: Course) => {
    onChange(course.id);
    setOpen(false);
    setKeyword(""); // Reset keyword after selection
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening popover
    onChange(null);
  };

  const triggerLabel = useMemo(() => {
    if (isLoadingCurrent) {
      return <LoaderCircle size={16} className="animate-spin" />;
    }
    if (currentCourse) {
      return (
        <span className="flex items-center gap-2">
          {currentCourse.banner_uri && (
            <img
              src={currentCourse.banner_uri}
              alt=""
              className="size-5 rounded-sm object-cover"
            />
          )}
          {currentCourse.name}
        </span>
      );
    }
    return placeholder;
  }, [currentCourse, isLoadingCurrent, placeholder]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal"
          disabled={disabled}
        >
          <span className="truncate pr-2">{triggerLabel}</span>
          <div className="flex items-center">
            {value && !disabled && (
              <XCircle
                className="mr-2 size-4 shrink-0 opacity-50 hover:opacity-100"
                onClick={handleClear}
              />
            )}
            <ChevronDown className="size-4 shrink-0 opacity-50" />
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) p-0">
        <div className="flex items-center gap-2 border-b p-2">
          <Search className="ml-1 size-4 shrink-0 opacity-50" />
          <Input
            ref={inputRef}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜尋課程名稱..."
            className="h-8 flex-1 border-none px-1 shadow-none focus-visible:ring-0"
          />
        </div>
        <div className="max-h-[300px] overflow-y-auto p-1">
          {isLoading && keyword && (
            <div className="flex items-center justify-center p-4">
              <LoaderCircle className="text-muted-foreground size-5 animate-spin" />
            </div>
          )}
          {!isLoading && keyword && courses.length === 0 && (
            <p className="text-muted-foreground p-4 text-center text-sm">
              找不到課程。
            </p>
          )}
          {!keyword && (
            <p className="text-muted-foreground p-4 text-center text-sm">
              請輸入關鍵字搜尋課程。
            </p>
          )}
          {courses.map((course) => (
            <Button
              key={course.id}
              variant="ghost"
              className={cn(
                "my-1 h-auto w-full justify-start gap-2 px-2 py-1.5 text-left",
                value === course.id && "bg-accent text-accent-foreground",
              )}
              onClick={() => handleSelect(course)}
              disabled={value === course.id}
            >
              {course.banner_uri && (
                <img
                  src={course.banner_uri}
                  alt=""
                  className="size-7 shrink-0 rounded-sm object-cover"
                />
              )}
              <div className="flex flex-col">
                <span className="text-sm font-medium leading-tight">
                  {course.name}
                </span>
                {course.description && (
                  <span className="text-muted-foreground line-clamp-1 text-xs">
                    {course.description}
                  </span>
                )}
              </div>
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
