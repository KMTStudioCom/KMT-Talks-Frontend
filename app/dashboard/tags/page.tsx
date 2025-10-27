"use client";
import { useTags, useSearchTags } from "@/hooks/useAPI";
import type { Tag } from "@/hooks/useAPI";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import AddTag from "@/components/dashboard/AddTag";
import EditTag from "@/components/dashboard/EditTag";
import DeleteTag from "@/components/dashboard/DeleteTag";
import Pagination from "@/components/Pagination";

const PAGE_SIZE = 25;

export default function Page() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const {
    data: allTags,
    isLoading: isLoadingAll,
    refetch: refetchAllTags,
  } = useTags(page, PAGE_SIZE);

  const { data: searchTags, isLoading: isLoadingSearch } = useSearchTags(
    search,
    page,
    PAGE_SIZE,
  );

  const tags = search !== "" ? searchTags?.data : allTags?.data;
  const maxPage =
    search !== ""
      ? Math.ceil((searchTags?.count ?? PAGE_SIZE) / PAGE_SIZE)
      : Math.ceil((allTags?.count ?? PAGE_SIZE) / PAGE_SIZE);

  const isLoading = search !== "" ? isLoadingSearch : isLoadingAll;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 max-sm:flex-col max-sm:items-start">
        <div className="text-xl font-semibold md:text-2xl">標籤管理</div>
        <div className="flex flex-1 items-center justify-end gap-2">
          <Input
            placeholder="搜尋標籤..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-64"
          />
          <AddTag refetch={refetchAllTags} />
        </div>
      </div>
      {/* Desktop Table View */}
      <div className="border-surface-2 bg-surface-1 hidden rounded-xl border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>名稱</TableHead>
              <TableHead className="w-24">動作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <>
                {[...Array(10)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Skeleton className="mb-2 h-4 w-32" />
                      <Skeleton className="h-4 w-48" />
                    </TableCell>
                    <TableCell className="flex gap-2">
                      <Skeleton className="size-10" />
                      <Skeleton className="size-10" />
                    </TableCell>
                  </TableRow>
                ))}
              </>
            ) : (
              tags?.map((tag: Tag) => (
                <TableRow key={tag.name}>
                  <TableCell>
                    <div className="font-semibold">{tag.name}</div>
                    <div>{tag.description}</div>
                  </TableCell>
                  <TableCell className="flex items-center justify-center gap-2">
                    <EditTag id={tag.id!} />
                    <DeleteTag id={tag.id!} name={tag.name} />
                  </TableCell>
                </TableRow>
              ))
            )}
            {!isLoading && tags?.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={3}
                  className="text-center text-slate-400 dark:text-slate-600"
                >
                  找不到符合的標籤
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className="space-y-3 md:hidden">
        {isLoading ? (
          <>
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="border-surface-2 bg-surface-1 rounded-xl border p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-56" />
                  </div>
                  <div className="ml-2 flex shrink-0 flex-col gap-1">
                    <Skeleton className="h-8 w-8 rounded-md" />
                    <Skeleton className="h-8 w-8 rounded-md" />
                  </div>
                </div>
              </div>
            ))}
          </>
        ) : tags && tags.length > 0 ? (
          tags.map((tag: Tag) => (
            <div
              key={tag.name}
              className="border-surface-2 bg-surface-1 rounded-xl border p-4"
            >
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-base font-semibold">
                    {tag.name}
                  </div>
                  {tag.description && (
                    <div className="text-muted-foreground mt-1 text-sm">
                      {tag.description}
                    </div>
                  )}
                </div>
                <div className="ml-2 flex shrink-0 flex-col gap-1">
                  <EditTag id={tag.id!} />
                  <DeleteTag id={tag.id!} name={tag.name} />
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="border-surface-2 bg-surface-1 text-muted-foreground rounded-xl border p-8 text-center">
            找不到符合的標籤
          </div>
        )}
      </div>
      <div className="flex justify-end gap-2">
        <Pagination
          color="secondary"
          page={page}
          total={maxPage}
          onChange={setPage}
        />
      </div>
    </div>
  );
}
