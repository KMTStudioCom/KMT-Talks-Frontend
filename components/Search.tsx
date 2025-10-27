"use client";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { X, LoaderCircle, Search } from "lucide-react";
import { twMerge } from "tailwind-merge";
import Link from "next/link";
import { useSearchCourses } from "@/hooks/useAPI";

export default function SearchComponent() {
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    return () => setMounted(false);
  }, []);
  useEffect(() => {
    if (open && inputRef) {
      inputRef.current?.focus();
    }
  }, [open, inputRef]);
  useEffect(() => {
    if (open) {
      setKeyword("");
    }
  }, [open]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
      }

      // Check for Command/Ctrl + K
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);
  return (
    <>
      <AnimatePresence initial={false}>
        <motion.button
          onClick={() => setOpen(true)}
          className="bg-surface-2 flex h-9 w-60 items-center justify-between rounded-md p-2 pl-4 text-sm text-gray-400 dark:text-gray-400"
          layoutId="search-button"
          layoutDependency={open}
        >
          <span>搜尋課程⋯</span>
          <AnimatePresence initial={false}>
            {!open && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded border border-gray-200 bg-white px-2 py-0.5 text-xs font-medium text-gray-500 dark:border-transparent dark:bg-white/5 dark:text-white/50"
              >
                ⌘ + K
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </AnimatePresence>
      {mounted
        ? createPortal(
            <AnimatePresence>
              {open && (
                <motion.div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-2">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/25 backdrop-blur-xs"
                    onClick={() => setOpen(false)}
                  />
                  <motion.div
                    className="relative w-full max-w-lg rounded-xl bg-white text-left shadow-xl dark:bg-[#14121d]"
                    layoutId="search-button"
                  >
                    <div className="flex items-center gap-4 border-b border-dashed border-gray-100 px-4 pr-3 dark:border-white/5">
                      <Search className="opacity-50" size={24} />
                      <input
                        type="text"
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        placeholder="搜尋課程⋯"
                        className="w-full bg-transparent py-3 text-xl text-gray-600 placeholder:text-gray-400 focus:outline-hidden dark:text-gray-400 dark:placeholder:text-gray-400"
                        ref={inputRef}
                      />
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-center rounded-lg border border-gray-200/50 p-1 text-gray-600 transition-colors hover:bg-gray-200 dark:border-white/5 dark:bg-white/5 dark:text-white/50 dark:hover:bg-white/10"
                      >
                        <X size={20} />
                      </motion.button>
                    </div>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: "240px" }}
                      exit={{ height: 0 }}
                      className="overflow-hidden"
                    >
                      <Result keyword={keyword} setOpen={setOpen} />
                    </motion.div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  );
}
function Result({
  keyword,
  setOpen,
}: {
  keyword: string;
  setOpen: (open: boolean) => void;
}) {
  const [debouncedKeyword, setDebouncedKeyword] = useState("");
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedKeyword(keyword);
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [keyword]);

  const { data, isLoading, isFetching, isError } = useSearchCourses(
    debouncedKeyword,
    1,
    10,
    { enabled: debouncedKeyword.trim() !== "", includeDisabled: false },
  );

  const renderContent = () => {
    if ((isLoading || isFetching) && debouncedKeyword.trim() !== "") {
      return <LoaderCircle size={32} className="animate-spin opacity-50" />;
    }

    if (!isError && (data?.data?.length ?? 0) > 0) {
      return data!.data.map((course) => (
        <Link
          key={course.id}
          className="border-b border-gray-100 px-4 py-2 transition-colors hover:bg-gray-50 dark:border-white/5 dark:hover:bg-white/5"
          href={`/course/${course.id}`}
          onClick={() => setOpen(false)}
        >
          <div className="font-medium text-gray-900 dark:text-white/90">
            {course.name}
          </div>
          <div className="text-sm text-gray-500 dark:text-white/75">
            {course.description}
          </div>
        </Link>
      ));
    }

    return (
      <div className="flex h-40 flex-col items-center justify-center gap-2">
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
    <div
      className={twMerge(
        "flex h-60 flex-col gap-2 overflow-y-scroll",
        (keyword === "" || (data?.data?.length ?? 0) === 0) &&
          "items-center justify-center",
      )}
    >
      {renderContent()}
    </div>
  );
}
