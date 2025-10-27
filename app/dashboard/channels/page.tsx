"use client";
import { useGroups } from "@/hooks/useAPI";
import Error from "@/components/Error";
import Loader from "@/components/Loader";
import Link from "next/link";
import { Plus, Eye, EyeOff } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/Pagination";
import { useQueryState, parseAsInteger, parseAsBoolean } from "nuqs";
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
  const [showDisabled, setShowDisabled] = useQueryState(
    "disabled",
    parseAsBoolean.withDefault(false),
  );
  const { isPending, error, data } = useGroups(page, PAGE_SIZE, showDisabled);
  const maxPage = data?.count ? Math.ceil(data?.count / PAGE_SIZE) : 1;
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <div className="text-xl font-semibold md:text-2xl">頻道</div>
        <div className="flex items-center gap-2">
          <Button
            variant={showDisabled ? "default" : "outline"}
            size="sm"
            onClick={() => setShowDisabled(!showDisabled)}
          >
            {showDisabled ? (
              <>
                <Eye size={16} className="mr-2" />
                <span className="hidden sm:inline">隱藏</span>已下架
                <span className="hidden sm:inline">頻道</span>
              </>
            ) : (
              <>
                <EyeOff size={16} className="mr-2" />
                <span className="hidden sm:inline">顯示</span>已下架
                <span className="hidden sm:inline">頻道</span>
              </>
            )}
          </Button>
          <Button asChild size="sm">
            <Link href="/dashboard/channels/new">
              <Plus size={20} className="mr-2" />
              <span className="hidden sm:inline">建立</span>
              頻道
            </Link>
          </Button>
        </div>
      </div>
      {isPending && <Loader />}
      {error && <Error />}
      {!isPending && !error && (
        <>
          <div className="mt-2 grid gap-4 sm:grid-cols-[repeat(auto-fill,minmax(300px,1fr))]">
            {data.data.map((item) => (
              <motion.div
                whileHover={{ scale: 1.025 }}
                transition={{ duration: 0.3 }}
                whileTap={{ scale: 0.95 }}
                key={item.id}
              >
                <Link
                  href={`/dashboard/channels/${item.id}`}
                  className="shadow-simple bg-surface-1 hover:bg-surface-2 relative block overflow-hidden rounded-2xl leading-6 transition-colors duration-300"
                >
                  {item.enable === false && (
                    <div className="absolute top-2 right-2 z-10 rounded-full bg-red-500/80 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                      已下架
                    </div>
                  )}
                  <img
                    src={item.banner_uri ?? "/images/course-placeholder.png"}
                    alt="課程"
                    className="aspect-video w-full rounded-t-lg bg-gray-300/75 object-cover"
                  />
                  <h2 className="p-2 px-4 font-semibold sm:p-4">{item.name}</h2>
                </Link>
              </motion.div>
            ))}
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <Pagination page={page} onChange={setPage} total={maxPage} />
          </div>
        </>
      )}
    </div>
  );
}
