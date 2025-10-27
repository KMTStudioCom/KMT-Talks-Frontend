"use client";
import { use } from "react";
import { useGroupInfo, useGroupCourses } from "@/hooks/useAPI";
import Error from "@/components/Error";
import Loader from "@/components/Loader";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Pen,
  Plus,
  SquareArrowOutUpRight,
  KeyRound,
  Eye,
  EyeOff,
} from "lucide-react";
import KeyValue from "@/components/KeyValue";
import { useQueryState, parseAsInteger, parseAsBoolean } from "nuqs";
import ChannelCourses from "@/components/ChannelCourses";
const PAGE_SIZE = 25;
import { Suspense } from "react";

export default function Page(props: {
  params: Promise<{
    id: string;
  }>;
}) {
  const params = use(props.params);
  const { id } = params;
  return (
    // You could have a loading skeleton as the `fallback` too
    <Suspense>
      <PageComponent id={id} />
    </Suspense>
  );
}

function PageComponent({ id }: { id: string }) {
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [showDisabled, setShowDisabled] = useQueryState(
    "disabled",
    parseAsBoolean.withDefault(false),
  );
  const { isPending, error, data } = useGroupInfo(id);
  const {
    isPending: coursesPending,
    error: coursesError,
    data: courses,
  } = useGroupCourses(id, page, PAGE_SIZE);
  const maxPage = courses?.count ? Math.ceil(courses?.count / PAGE_SIZE) : 1;

  return (
    <>
      {(isPending || coursesPending) && <Loader />}
      {(error || coursesError) && <Error />}
      {data && courses && (
        <div className="-m-4 flex h-screen overflow-y-auto border-l border-gray-200 max-sm:flex-col dark:border-gray-800">
          <div className="bg-surface-1 relative flex h-full w-full max-w-full flex-col border-gray-200 px-4 py-2 max-sm:border-b sm:h-full sm:w-[300px] sm:overflow-y-auto sm:border-r md:w-[350px] dark:border-gray-800">
            <img
              src={data.banner_uri}
              className="pointer-events-none absolute top-0 left-0 aspect-video w-full bg-gray-300/75 object-cover"
              alt=""
              style={{
                maskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,0.5), rgba(0,0,0,0))",
              }}
            />
            <img
              src={data.icon_uri!}
              className="relative mx-auto mt-20 mb-2 size-16 rounded-full bg-white object-cover shadow-xl"
              alt=""
            />
            <h1 className="relative text-center text-xl font-semibold tracking-tighter text-slate-800 dark:text-slate-200">
              {data.name}
            </h1>
            <KeyValue label="描述">{data?.description}</KeyValue>
            <KeyValue label="上架狀態">
              {data.enable ? "已上架" : "已下架"}
            </KeyValue>
            <KeyValue label="閱覽權限">
              {{
                public: "公開",
                group: "僅限群組成員",
              }[data.view_scope] ?? data.view_scope}
            </KeyValue>
            <KeyValue label="標籤">
              {data.tags?.map((x) => x.name).join(", ") ?? "無"}
            </KeyValue>
            <div className="flex-1" />
            <Button
              asChild
              size="sm"
              variant="outline"
              className="my-1 w-full shrink-0 rounded-xl"
            >
              <Link href={`/channel/${id}`} target="_blank">
                <SquareArrowOutUpRight size={20} className="mr-2" />
                檢視頻道
              </Link>
            </Button>
            <Button
              asChild
              size="sm"
              variant="outline"
              className="my-1 w-full shrink-0 rounded-xl"
            >
              <Link href={`/dashboard/channels/${id}/premission`}>
                <KeyRound size={20} className="mr-2" />
                權限管理
              </Link>
            </Button>
            <Button
              asChild
              size="sm"
              className="my-1 w-full shrink-0 rounded-xl"
            >
              <Link href={`/dashboard/channels/${id}/edit`}>
                <Pen size={20} className="mr-2" />
                編輯頻道
              </Link>
            </Button>
          </div>
          <div className="h-screen w-full sm:overflow-y-auto">
            <div className="flex items-center justify-between gap-2 p-4 pb-0">
              <div className="text-xl font-semibold md:text-2xl">課程</div>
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
                      <span className="hidden sm:inline">課程</span>
                    </>
                  ) : (
                    <>
                      <EyeOff size={16} className="mr-2" />
                      <span className="hidden sm:inline">顯示</span>已下架
                      <span className="hidden sm:inline">課程</span>
                    </>
                  )}
                </Button>
                <Button asChild size="sm">
                  <Link href={`/dashboard/courses/new?group=${id}`}>
                    <Plus size={20} className="mr-2" />
                    <span className="hidden sm:inline">建立</span>
                    課程
                  </Link>
                </Button>
              </div>
            </div>
            <div className="p-4">
              <ChannelCourses
                id={id}
                dashboardLink
                showDisabled={showDisabled}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
