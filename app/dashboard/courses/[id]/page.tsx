"use client";
import { useCourseInfo, useCourseContent } from "@/hooks/useAPI";
import Error from "@/components/Error";
import Loader from "@/components/Loader";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import KeyValue from "@/components/KeyValue";
import {
  Plus,
  Pen,
  FileVideo,
  Check,
  X,
  GripVertical,
  Loader2,
  SquareArrowOutUpRight,
  ArrowLeft,
  ArrowDownUp,
} from "lucide-react";
import Clapperboard from "@/components/icon/Clapperboard";
import { useEffect, useState, use } from "react";
import { Reorder } from "motion/react";
import { twMerge } from "tailwind-merge";
import useJWT from "@/hooks/useJWT";

export default function CoursePage(props: {
  params: Promise<{
    id: string;
  }>;
}) {
  const params = use(props.params);
  const API_HOST = process.env.NEXT_PUBLIC_API_HOST;
  const { jwt } = useJWT();
  const { id } = params;
  const { isPending, error, data } = useCourseContent(id);
  const {
    isPending: courseInfoPending,
    error: courseInfoError,
    data: courseInfo,
  } = useCourseInfo(id);
  const [editOrder, setEditOrder] = useState(false);
  const [items, setItems] = useState<typeof data>([]);
  const [isLoading, setIsLoading] = useState(false);
  useEffect(() => {
    if (data) setItems(data);
  }, [data]);
  async function updateOrder() {
    if (items) {
      setIsLoading(true);
      const response = await fetch(`${API_HOST}course/${id}/content/order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwt}`,
        },
        body: JSON.stringify(items.map((x) => x.id)),
      });
      setEditOrder(false);
      setIsLoading(false);
    }
  }
  async function cancelUpdateOrder() {
    setEditOrder(false);
    setItems(data);
  }
  return (
    <div>
      {courseInfo && data && (
        <div className="-m-4 flex h-full border-l border-gray-200 max-sm:flex-col dark:border-gray-800">
          <div className="bg-surface-1 flex w-full max-w-full flex-col overflow-y-auto border-gray-200 px-4 py-2 max-sm:border-b sm:h-screen sm:w-[300px] sm:border-r md:w-[350px] dark:border-gray-800">
            <Button
              asChild
              size="sm"
              variant="outline"
              className="w-full shrink-0 rounded-xl"
              disabled={!courseInfo.group_id}
            >
              <Link href={`/dashboard/channels/${courseInfo.group_id}`}>
                <ArrowLeft size={20} className="mr-2" />
                返回頻道
              </Link>
            </Button>
            {courseInfo.banner_uri && (
              <img
                src={courseInfo.banner_uri}
                className="my-2 aspect-video w-full rounded-xl bg-gray-300/75 object-cover"
                alt=""
              />
            )}
            <h1 className="text-xl font-semibold tracking-tighter text-slate-800 dark:text-slate-200">
              {courseInfo.name}
            </h1>
            <p>{courseInfo?.description}</p>
            <KeyValue label="上架狀態">
              {courseInfo.enable ? "已上架" : "已下架"}
            </KeyValue>
            <KeyValue label="編號">{courseInfo.id}</KeyValue>
            <KeyValue label="建立時間">
              {new Date(courseInfo.created_at).toLocaleString()}
            </KeyValue>
            <KeyValue label="閱覽權限">
              {{
                public: "公開",
                group: "僅限群組成員",
              }[courseInfo.view_scope] ?? courseInfo.view_scope}
            </KeyValue>
            <KeyValue label="分類">
              {courseInfo.category?.name || "無"}
            </KeyValue>
            <KeyValue label="標籤">
              {courseInfo.tags.map((x) => x.name)?.join("、") ?? "無"}
            </KeyValue>
            <KeyValue label="講師">
              {courseInfo.tutors.map((x) => x.name)?.join("、") ?? "無"}
            </KeyValue>
            <div className="flex-1" />
            {!editOrder && (
              <div className="flex flex-col gap-2">
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="w-full shrink-0 rounded-xl"
                >
                  <Link href={`/course/${id}`} target="_blank">
                    <SquareArrowOutUpRight size={20} className="mr-2" />
                    檢視課程頁面
                  </Link>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditOrder(true)}
                  className="w-full shrink-0 rounded-xl"
                  disabled={!items || items.length === 0}
                >
                  <ArrowDownUp size={20} className="mr-2" />
                  更改順序
                </Button>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="w-full shrink-0 rounded-xl"
                >
                  <Link href={`/dashboard/courses/${id}/edit`}>
                    <Pen size={20} className="mr-2" />
                    編輯課程
                  </Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  className="w-full shrink-0 rounded-xl"
                >
                  <Link href={`/dashboard/courses/${id}/content/add`}>
                    <Plus size={20} className="mr-2" />
                    加入影片
                  </Link>
                </Button>
              </div>
            )}
            {editOrder && (
              <div className="flex flex-col gap-2">
                <p className="text-center text-sm">
                  {editOrder ? "拖動項目來編輯順序" : courseInfo.description}
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={cancelUpdateOrder}
                  disabled={isLoading}
                >
                  <X size={20} className="mr-2" />
                  取消
                </Button>
                <Button size="sm" onClick={updateOrder} disabled={isLoading}>
                  {isLoading ? (
                    <Loader2 size={20} className="mr-2 animate-spin" />
                  ) : (
                    <Check size={20} className="mr-2" />
                  )}
                  完成
                </Button>
              </div>
            )}
          </div>
          <div className="w-full sm:max-h-screen sm:overflow-y-auto">
            {items && items.length > 0 && (
              <Reorder.Group
                axis="y"
                values={items}
                onReorder={setItems}
                as="div"
                className="flex flex-col gap-1 p-4"
              >
                {items.map((x) => (
                  <Reorder.Item value={x} as="div" key={x.id}>
                    <Link
                      href={`/dashboard/courses/${id}/content/${x.id}`}
                      className={twMerge(
                        "group flex items-center gap-4 rounded-xl border-[0.5px] border-gray-500/10 bg-linear-to-b from-white to-white/50 px-4 py-2 shadow-md shadow-black/5 hover:from-gray-50 dark:border-gray-700/30 dark:from-white/5 dark:to-white/2.5 dark:hover:from-slate-500/30 dark:hover:to-slate-500/15",
                        editOrder && "pointer-events-none",
                      )}
                    >
                      {editOrder ? (
                        <GripVertical className="shrink-0 opacity-25" />
                      ) : (
                        <FileVideo className="shrink-0" />
                      )}
                      <div>
                        <div className="font-medium">{x.title}</div>
                        <div className="text-gray-500">
                          <StatusBadge className="mr-2" status={x.status} />
                          {x.summary}
                        </div>
                      </div>
                    </Link>
                  </Reorder.Item>
                ))}
              </Reorder.Group>
            )}
            {items && !items.length && !isPending && (
              <div className="my-8 flex flex-col items-center justify-center gap-2 text-center text-slate-600 dark:text-slate-400">
                <Clapperboard size={48} strokeWidth={1.5} />
                <div className="text-xl font-medium">課程內尚未有影片</div>
                點選左下角「加入影片」來新增影片
              </div>
            )}
          </div>
        </div>
      )}
      {(isPending || courseInfoPending) && <Loader />}
      {(error || courseInfoError) && <Error />}
    </div>
  );
}

function StatusBadge({
  status,
  className = "",
}: {
  status: string;
  className?: string;
}) {
  const statusMap: Record<string, string> = {
    available: "可供觀看",
    processing: "處理中",
    upload_pending: "尚未上傳",
  };
  return (
    <span
      className={twMerge(
        "border-surface-3 rounded-sm border px-1.5 py-1 text-sm",
        "bg-gray-500/10 text-gray-600 dark:text-slate-400",
        status === "available" &&
          "border-green-500/20 bg-green-500/10 text-green-600",
        status === "upload_pending" && "border-dashed bg-transparent",
        className,
      )}
    >
      {statusMap[status] || status}
    </span>
  );
}
