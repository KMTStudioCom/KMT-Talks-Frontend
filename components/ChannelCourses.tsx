"use client";
import { useGroupCourses } from "@/hooks/useAPI";
import Error from "@/components/Error";
import Loader from "@/components/Loader";
import { BookDashed, EyeOff, Eye } from "lucide-react";
import CourseCard from "@/components/CourseCard";
import Pagination from "@/components/Pagination";
import { useQueryState, parseAsInteger, parseAsBoolean } from "nuqs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Suspense } from "react";

const PAGE_SIZE = 25;

export default function ChannelCoursesComponent({
  id,
  dashboardLink = false,
  showDisabled,
}: {
  id: string | number;
  dashboardLink?: boolean;
  showDisabled?: boolean;
}) {
  return (
    // You could have a loading skeleton as the `fallback` too
    <Suspense>
      <ChannelCourses id={id} dashboardLink={dashboardLink} showDisabled={showDisabled} />
    </Suspense>
  );
}
function ChannelCourses({
  id,
  dashboardLink = false,
  showDisabled = false,
}: {
  id: string | number;
  dashboardLink?: boolean;
  showDisabled?: boolean;
}) {
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const {
    isPending: coursesPending,
    error: coursesError,
    data: courses,
  } = useGroupCourses(id, page, PAGE_SIZE, showDisabled);
  const maxPage = courses?.count ? Math.ceil(courses?.count / PAGE_SIZE) : 1;
  
  if (coursesPending) {
    return <Loader />;
  }
  if (coursesError) {
    return <Error />;
  }
  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-2">
        {courses.data.map((course) => (
          <CourseCard
            key={course.id}
            id={course.id}
            title={course.name}
            description={course.description}
            src={course.banner_uri!}
            href={
              dashboardLink
                ? `/dashboard/courses/${course.id}`
                : `/course/${course.id}`
            }
            badge={
              !course.enable
                ? { text: "已下架", variant: "secondary" }
                : undefined
            }
          />
        ))}
      </div>
      {courses.data.length === 0 && (
        <div className="flex flex-col items-center justify-center gap-2 text-center text-slate-600 dark:text-slate-400">
          <BookDashed size={48} strokeWidth={1.5} />
          {showDisabled ? "這個頻道內尚無已下架課程" : "這個頻道內尚無課程"}
        </div>
      )}
      {courses.count > PAGE_SIZE && (
        <div className="flex justify-end gap-2 p-4">
          <Pagination page={page} onChange={setPage} total={maxPage} />
        </div>
      )}
    </>
  );
}
