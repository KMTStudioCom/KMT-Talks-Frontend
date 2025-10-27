"use client";
import { motion } from "motion/react";
import CourseCard from "@/components/CourseCard";
import FeatureSection from "@/components/FeatureSection";
import { twMerge } from "tailwind-merge";
import { useQueryState, parseAsInteger } from "nuqs";
import { useCourses, useCategories } from "@/hooks/useAPI";
import Error from "@/components/Error";
import Loader from "@/components/Loader";
import { Skeleton } from "@/components/ui/skeleton";
import Pagination from "@/components/Pagination";
import Shapes from "@/components/icon/Shapes";
const PAGE_SIZE = 25;
import { Suspense } from "react";

export default function Page() {
  return (
    // You could have a loading skeleton as the `fallback` too
    <Suspense>
      <PageComponent />
    </Suspense>
  );
}

function PageComponent() {
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [category, setCategory] = useQueryState(
    "category",
    parseAsInteger.withDefault(-1),
  );
  const { isPending, error, data } = useCourses(category, page, PAGE_SIZE);
  const { data: categories, isLoading: isCategoriesLoading } = useCategories(
    1,
    100,
  );
  const maxPage = Math.ceil((data?.count ?? PAGE_SIZE) / PAGE_SIZE);

  return (
    <>
      <div className="-mt-4 gap-0.5 self-start overflow-y-auto pb-4 backdrop-blur-sm">
        <div
          className={twMerge(
            "mx-auto flex scroll-px-4 md:container max-md:px-4",
            "transition-all",
            category !== -1 && "-translate-x-3 md:-translate-x-4",
          )}
        >
          <CategoryButton
            active={category === -1}
            onClick={() => setCategory(-1)}
          >
            所有課程
          </CategoryButton>
          {isCategoriesLoading &&
            Array.from({ length: 10 })
              .fill(0)
              .map((_, i) => (
                <Skeleton key={i} className="ml-2 h-10 w-24 rounded-xl" />
              ))}
          {!isCategoriesLoading &&
            categories &&
            categories.data.map((item) => (
              <CategoryButton
                key={item.id}
                active={category === item.id}
                onClick={() => setCategory(item.id)}
              >
                {item.name}
              </CategoryButton>
            ))}
        </div>
      </div>
      {isPending && <Loader />}
      {error && <Error />}
      {data && (
        <div className="mx-auto md:container">
          <FeatureSection scrollOnMobile={false} hideTitle>
            {data.data.map((course) => (
              <CourseCard
                key={course.id}
                id={course.id}
                title={course.name}
                description={course.description}
                src={course.banner_uri!}
              />
            ))}
          </FeatureSection>
          {data.data.length === 0 && (
            <div className="my-8 flex flex-col items-center justify-center gap-2 text-center text-slate-600 dark:text-slate-400">
              <Shapes size={48} strokeWidth={1.5} />
              <div className="text-xl font-medium">查無符合結果的課程</div>
              <div className="text-balance px-4 text-center">
                目前沒有符合篩選條件的課程，也許你可以試試其他分類
                <span className="absolute">。</span>
              </div>
            </div>
          )}
          {maxPage > 1 && (
            <div className="flex justify-end gap-2">
              <Pagination
                color="secondary"
                page={page}
                total={maxPage}
                onChange={setPage}
              />
            </div>
          )}
        </div>
      )}
    </>
  );
}

function CategoryButton({
  children,
  active,
  ...props
}: {
  children: React.ReactNode;
  active?: boolean;
} & React.ComponentProps<"button">) {
  return (
    <button
      className={twMerge(
        "relative shrink-0 rounded-xl px-3 py-2 text-slate-400 transition-all max-md:text-sm md:px-4 dark:text-slate-500",
        active
          ? "font-medium text-slate-800 dark:text-slate-100"
          : "hover:text-slate-800 active:font-medium dark:hover:text-slate-100",
      )}
      {...props}
    >
      {active && (
        <motion.div
          layout
          initial={false}
          layoutId="category-active"
          className="shadow-simple absolute left-0 top-0 h-full w-full rounded-xl bg-surface-1"
        />
      )}
      <span className="relative z-10">{children}</span>
    </button>
  );
}
