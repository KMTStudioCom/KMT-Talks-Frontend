"use client";
import { useState } from "react";
import Loader from "@/components/Loader";
import ErrorComponent from "@/components/Error";
import { useQueryState, parseAsInteger } from "nuqs";
import { useContributions } from "@/hooks/useAPI";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Pagination from "@/components/Pagination";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { getStatusConfig, STATUS_CONFIG } from "@/lib/status-config";

const PAGE_SIZE_DEFAULT = 10;

export default function ContributionsPage() {
  const [activeTab, setActiveTab] = useState<string>("requires-action");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [itemsPerPage, setItemsPerPage] = useState<number>(PAGE_SIZE_DEFAULT);
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));

   // 根據 tab 決定實際的狀態篩選
  const getActualStatusFilter = () => {
    if (activeTab === "requires-action") {
      // 需要人工介入的狀態：
      // - 審核狀態 pending, release_pending
      // - 或尚未生成合約 contract_status=not_generated
      if (statusFilter === "all") {
        return {
          status: "pending,release_pending",
          contract_status: "not_generated",
          query_type: "or",
        } as any;
      }
      return statusFilter;
    }
    return statusFilter;
  };

  const { data, isPending, error } = useContributions(
    page,
    itemsPerPage,
    getActualStatusFilter() as any,
  );

  const totalPages = data ? Math.ceil(data.count / itemsPerPage) : 1;

  // 根據 tab 過濾狀態選項
  const getStatusOptions = () => {
    if (activeTab === "requires-action") {
      return [
        { value: "all", label: "全部待處理" },
        { value: "pending", label: STATUS_CONFIG.pending.text },
        { value: "release_pending", label: STATUS_CONFIG.release_pending.text },
      ];
    }
    return [
      { value: "all", label: "全部狀態" },
      { value: "pending", label: STATUS_CONFIG.pending.text },
      { value: "approve", label: STATUS_CONFIG.approve.text },
      { value: "reject", label: STATUS_CONFIG.reject.text },
      { value: "process_pending", label: STATUS_CONFIG.process_pending.text },
      { value: "processing", label: STATUS_CONFIG.processing.text },
      { value: "release_pending", label: STATUS_CONFIG.release_pending.text },
      { value: "released", label: STATUS_CONFIG.released.text },
    ];
  };

  // 當 tab 變更時重置篩選
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setStatusFilter("all");
    setPage(1);
  };

  const getStatusBadge = (status: string) => {
    const config = getStatusConfig(status);
    return (
      <Badge variant="outline" className={config.style}>
        {config.text}
      </Badge>
    );
  };

  /**
   * 回傳不同狀態對應的卡片邊框顏色
   */
  const getCardClass = (status: string) => {
    const config = getStatusConfig(status);
    return config.cardBorder;
  };

  const renderContent = () => (
    <>
      {isPending && <Loader />}
      {error && <ErrorComponent />}

      {data && (
        <>
          {/* Card View */}
          <div className="flex flex-col gap-3">
            {data.data.map((item) => (
              <Link
                href={`/dashboard/contributions/${item.contribution_uid}`}
                key={item.id}
                className={cn(
                  "hover:bg-surface-2 active:bg-surface-3 cursor-pointer rounded-r-xl border-l-4 bg-white px-5 py-4 shadow-xs transition-colors dark:border-gray-700 dark:bg-slate-900/50", // base classes
                  getCardClass(item.status),
                )}
              >
                <div className="flex items-start justify-between gap-4 max-sm:flex-col">
                  <div className="space-y-1">
                    <div className="text-base leading-6 font-medium md:text-lg">
                      {item.course_name}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(item.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="shrink-0">{getStatusBadge(item.status)}</div>
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex justify-end">
              <Pagination
                page={page}
                total={totalPages}
                onChange={setPage}
                color="secondary"
              />
            </div>
          )}
        </>
      )}
    </>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            投稿管理
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            管理和審核所有投稿內容
          </p>
        </div>
        <Button asChild variant="outline">
          <a
            href="https://forms.gle/Hbg5hwd5rd92oYvD6"
            target="_blank"
            rel="noopener noreferrer"
          >
            投稿表單
            <ExternalLink className="ml-2 size-4" />
          </a>
        </Button>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="w-full"
      >
        <div className="border-b border-gray-200 dark:border-gray-700">
          <TabsList className="h-auto bg-transparent p-0">
            <TabsTrigger
              value="requires-action"
              className="relative h-12 rounded-none border-b-2 border-transparent bg-transparent px-6 data-[state=active]:border-orange-500 data-[state=active]:bg-transparent data-[state=active]:text-orange-600 data-[state=active]:shadow-none dark:data-[state=active]:text-orange-400"
            >
              <div className="flex items-center gap-2">
                <div className="size-2 rounded-full bg-orange-500" />
                <span className="font-medium">需要處理</span>
              </div>
            </TabsTrigger>
            <TabsTrigger
              value="all"
              className="relative h-12 rounded-none border-b-2 border-transparent bg-transparent px-6 data-[state=active]:border-blue-500 data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:shadow-none dark:data-[state=active]:text-blue-400"
            >
              <div className="flex items-center gap-2">
                <div className="size-2 rounded-full bg-gray-400" />
                <span className="font-medium">全部狀態</span>
              </div>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="requires-action" className="mt-6 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex-1">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-64">
                  <SelectValue placeholder="篩選待處理項目" />
                </SelectTrigger>
                <SelectContent>
                  {getStatusOptions().map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center gap-2">
                        {option.value === "pending" && (
                          <div className="size-1.5 rounded-full bg-yellow-500" />
                        )}
                        {option.value === "release_pending" && (
                          <div className="size-1.5 rounded-full bg-orange-500" />
                        )}
                        {option.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Select
              value={String(itemsPerPage)}
              onValueChange={(v) => setItemsPerPage(Number(v))}
            >
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 筆/頁</SelectItem>
                <SelectItem value="25">25 筆/頁</SelectItem>
                <SelectItem value="50">50 筆/頁</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {activeTab === "requires-action" &&
            data &&
            data.data.length === 0 &&
            !isPending && (
              <div className="py-12 text-center">
                <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/20">
                  <svg
                    className="h-12 w-12 text-green-600 dark:text-green-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <h3 className="mb-2 text-lg font-medium text-gray-900 dark:text-gray-100">
                  太棒了！
                </h3>
                <p className="text-gray-500 dark:text-gray-400">
                  目前沒有需要處理的投稿
                </p>
              </div>
            )}

          {renderContent()}
        </TabsContent>

        <TabsContent value="all" className="mt-6 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex-1">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-64">
                  <SelectValue placeholder="篩選狀態" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部狀態</SelectItem>
                  <SelectGroup>
                    <SelectLabel>投稿審核</SelectLabel>
                    <SelectItem value="pending">
                      <div className="flex items-center gap-2">
                        <div className="size-1.5 rounded-full bg-yellow-500" />
                        {STATUS_CONFIG.pending.text}
                      </div>
                    </SelectItem>
                    <SelectItem value="approve">
                      <div className="flex items-center gap-2">
                        <div className="size-1.5 rounded-full bg-purple-500" />
                        {STATUS_CONFIG.approve.text}
                      </div>
                    </SelectItem>
                    <SelectItem value="reject">
                      <div className="flex items-center gap-2">
                        <div className="size-1.5 rounded-full bg-red-500" />
                        {STATUS_CONFIG.reject.text}
                      </div>
                    </SelectItem>
                  </SelectGroup>
                  <SelectGroup>
                    <SelectLabel>檔案處理</SelectLabel>
                    <SelectItem value="process_pending">
                      <div className="flex items-center gap-2">
                        <div className="size-1.5 rounded-full bg-blue-500" />
                        {STATUS_CONFIG.process_pending.text}
                      </div>
                    </SelectItem>
                    <SelectItem value="processing">
                      <div className="flex items-center gap-2">
                        <div className="size-1.5 rounded-full bg-blue-500" />
                        {STATUS_CONFIG.processing.text}
                      </div>
                    </SelectItem>
                  </SelectGroup>
                  <SelectGroup>
                    <SelectLabel>課程發布</SelectLabel>
                    <SelectItem value="release_pending">
                      <div className="flex items-center gap-2">
                        <div className="size-1.5 rounded-full bg-orange-500" />
                        {STATUS_CONFIG.release_pending.text}
                      </div>
                    </SelectItem>
                    <SelectItem value="released">
                      <div className="flex items-center gap-2">
                        <div className="size-1.5 rounded-full bg-green-500" />
                        {STATUS_CONFIG.released.text}
                      </div>
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <Select
              value={String(itemsPerPage)}
              onValueChange={(v) => setItemsPerPage(Number(v))}
            >
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 筆/頁</SelectItem>
                <SelectItem value="25">25 筆/頁</SelectItem>
                <SelectItem value="50">50 筆/頁</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {renderContent()}
        </TabsContent>
      </Tabs>
    </div>
  );
}
