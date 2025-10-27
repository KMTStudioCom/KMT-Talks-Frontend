"use client";
import { useTutors, useSearchTutors } from "@/hooks/useAPI";
import type { Tutor } from "@/hooks/useAPI";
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
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import AddTutor from "@/components/dashboard/AddTutor";
import EditTutor from "@/components/dashboard/EditTutor";
import DeleteTutor from "@/components/dashboard/DeleteTutor";
import Pagination from "@/components/Pagination";

const PAGE_SIZE = 25;

export default function Page() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { data: allTutors, isLoading: isLoadingAll } = useTutors(
    page,
    PAGE_SIZE,
  );
  const { data: searchTutors, isLoading: isLoadingSearch } = useSearchTutors(
    search,
    page,
    PAGE_SIZE,
  );

  const tutors = search !== "" ? searchTutors?.data : allTutors?.data;
  const maxPage =
    search !== ""
      ? Math.ceil((searchTutors?.count ?? PAGE_SIZE) / PAGE_SIZE)
      : Math.ceil((allTutors?.count ?? PAGE_SIZE) / PAGE_SIZE);

  const isLoading = search !== "" ? isLoadingSearch : isLoadingAll;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 max-sm:flex-col max-sm:items-start">
        <div className="text-xl font-semibold md:text-2xl">講師管理</div>
        <div className="flex flex-1 items-center justify-end gap-2">
          <Input
            placeholder="搜尋講師..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-64"
          />
          <AddTutor />
        </div>
      </div>
      {/* Desktop Table View */}
      <div className="border-surface-2 bg-surface-1 hidden rounded-xl border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12"></TableHead>
              <TableHead>名稱</TableHead>
              <TableHead>描述</TableHead>
              <TableHead>網站</TableHead>
              <TableHead className="w-24">動作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <>
                {[...Array(10)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Skeleton className="h-10 w-10 rounded-full" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="mb-1 h-4 w-32" />
                      <Skeleton className="h-4 w-32" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-48" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-32" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-32" />
                    </TableCell>
                  </TableRow>
                ))}
              </>
            ) : (
              tutors?.map((tutor: Tutor) => (
                <TableRow key={tutor.id}>
                  <TableCell>
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={tutor.avatar_uri} alt={tutor.name} />
                      <AvatarFallback className="text-sm">
                        {tutor.name[0]}
                      </AvatarFallback>
                    </Avatar>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{tutor.name}</div>
                    {tutor.title}
                  </TableCell>
                  <TableCell>
                    {tutor.description && (
                      <div className="text-muted-foreground max-w-80 text-sm">
                        {tutor.description}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {tutor.website && (
                      <a
                        href={tutor.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        {tutor.website}
                      </a>
                    )}
                  </TableCell>
                  <TableCell className="flex items-center justify-center gap-2">
                    <EditTutor id={tutor.id!} />
                    <DeleteTutor id={tutor.id!} name={tutor.name} />
                  </TableCell>
                </TableRow>
              ))
            )}
            {!isLoading && tutors?.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-slate-400 dark:text-slate-600"
                >
                  找不到符合的講師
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
                <div className="mb-3 flex items-start gap-3">
                  <Skeleton className="h-12 w-12 shrink-0 rounded-full" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <div className="ml-2 flex shrink-0 flex-col gap-1">
                    <Skeleton className="h-8 w-8 rounded-md" />
                    <Skeleton className="h-8 w-8 rounded-md" />
                  </div>
                </div>
                <div className="border-surface-3 border-t pt-3">
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
            ))}
          </>
        ) : tutors && tutors.length > 0 ? (
          tutors.map((tutor: Tutor) => (
            <div
              key={tutor.id}
              className="border-surface-2 bg-surface-1 rounded-xl border p-4"
            >
              <div className="mb-3 flex items-start gap-3">
                <Avatar className="h-12 w-12 shrink-0">
                  <AvatarImage src={tutor.avatar_uri} alt={tutor.name} />
                  <AvatarFallback className="text-sm">
                    {tutor.name[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-base font-semibold">
                    {tutor.name}
                  </div>
                  {tutor.title && (
                    <div className="text-muted-foreground truncate text-sm">
                      {tutor.title}
                    </div>
                  )}
                  {tutor.description && (
                    <div className="text-muted-foreground mt-1 line-clamp-2 text-sm">
                      {tutor.description}
                    </div>
                  )}
                </div>
                <div className="ml-2 flex shrink-0 flex-col gap-1">
                  <EditTutor id={tutor.id!} />
                  <DeleteTutor id={tutor.id!} name={tutor.name} />
                </div>
              </div>
              {tutor.website && (
                <div className="border-surface-3 border-t pt-3">
                  <a
                    href={tutor.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary block truncate text-sm hover:underline"
                  >
                    {tutor.website}
                  </a>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="border-surface-2 bg-surface-1 text-muted-foreground rounded-xl border p-8 text-center">
            找不到符合的講師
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
