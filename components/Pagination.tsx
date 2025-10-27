"use client";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect } from "react";
interface PaginationProps {
  color?: "primary" | "secondary";
  page: number;
  total: number;
  onChange: (page: number) => void;
}

export default function Pagination({
  color = "primary",
  page,
  total,
  onChange,
}: PaginationProps) {
  useEffect(() => {
    if (page > total && total >= 1) {
      onChange(total);
    }
  }, [page, total, onChange]);
  const getPageNumbers = (): number[] => {
    const pages: number[] = [];
    const maxPagesToShow = 5;

    if (total <= maxPagesToShow) {
      for (let i = 1; i <= total; i++) {
        pages.push(i);
      }
    } else {
      if (page <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push(-1); // Separator
        pages.push(total);
      } else if (page >= total - 2) {
        pages.push(1);
        pages.push(-1); // Separator
        for (let i = total - 3; i <= total; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push(-1); // Separator
        for (let i = page - 1; i <= page + 1; i++) {
          pages.push(i);
        }
        pages.push(-1); // Separator
        pages.push(total);
      }
    }
    return pages;
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="icon"
        onClick={() => onChange(Math.max(1, page - 1))}
        disabled={page === 1}
        className={cn(
          color === "secondary" &&
            "border-gray-200 hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800",
        )}
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>
      {getPageNumbers().map((pageNum, index) =>
        pageNum === -1 ? (
          <span key={`separator-${index}`} className="px-2">
            ...
          </span>
        ) : (
          <Button
            key={pageNum}
            variant={pageNum === page ? "default" : "outline"}
            onClick={() => onChange(pageNum)}
            className={cn(
              "min-w-[40px]",
              color === "secondary" &&
                pageNum === page &&
                "bg-gray-900 text-white hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-200",
              color === "secondary" &&
                pageNum !== page &&
                "border-gray-200 hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800",
            )}
          >
            {pageNum}
          </Button>
        ),
      )}
      <Button
        variant="outline"
        size="icon"
        onClick={() => onChange(Math.min(total, page + 1))}
        disabled={page === total}
        className={cn(
          color === "secondary" &&
            "border-gray-200 hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800",
        )}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
