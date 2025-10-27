"use client";
import { useCourses } from "@/hooks/useAPI";
import Error from "@/components/Error";
import Loader from "@/components/Loader";
import Link from "next/link";
import { useQueryState, parseAsInteger, parseAsBoolean } from "nuqs";
import Pagination from "@/components/Pagination";
import { Button } from "@/components/ui/button";
import { Plus, EyeOff, Eye } from "lucide-react";
import CourseCard from "@/components/CourseCard";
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
  const [showDisabled, setShowDisabled] = useQueryState("disabled", parseAsBoolean.withDefault(false));
  const { isPending, error, data } = useCourses(-1, page, PAGE_SIZE, showDisabled);
  const maxPages = Math.ceil((data?.count ?? PAGE_SIZE) / PAGE_SIZE);
  
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <div className="text-xl font-semibold md:text-2xl">課程</div>
        <div className="flex items-center gap-2">
          <Button
            variant={showDisabled ? "default" : "outline"}
            size="sm"
            onClick={() => setShowDisabled(!showDisabled)}
          >
            {showDisabled ? (
              <>
                <EyeOff size={16} className="mr-2" />
                隱藏已下架課程
              </>
            ) : (
              <>
                <Eye size={16} className="mr-2" />
                顯示已下架課程
              </>
            )}
          </Button>
          <Button asChild size="sm">
            <Link href="/dashboard/courses/new">
              <Plus size={16} className="mr-2" />
              建立課程
            </Link>
          </Button>
        </div>
      </div>
      {isPending && <Loader />}
      {error && <Error />}
      {data && (
        <>
          <div className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
            {data.data.map((x) => (
              <CourseCard
                key={x.id}
                id={x.id}
                title={x.name}
                description={x.description}
                src={x.banner_uri!}
                href={`/dashboard/courses/${x.id}`}
                badge={
                  !x.enable
                    ? { text: "已下架", variant: "secondary" }
                    : undefined
                }
              />
            ))}
          </div>
          <div className="mt-4">
            <Pagination page={page} total={maxPages} onChange={setPage} />
          </div>
        </>
      )}
    </div>
  );
}
