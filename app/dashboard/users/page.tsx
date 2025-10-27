"use client";
import { useUsers, useSearchUsers } from "@/hooks/useAPI";
import type { User } from "@/hooks/useAPI";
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
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import Pagination from "@/components/Pagination";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Eye } from "lucide-react";

const PAGE_SIZE = 25;
export default function Page() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { data: allUsers, isLoading: isLoadingAll } = useUsers(page, PAGE_SIZE);
  const { data: searchUsers, isLoading: isLoadingSearch } = useSearchUsers(
    search,
    page,
    PAGE_SIZE,
  );

  const users = search !== "" ? searchUsers?.data : allUsers?.data;
  const maxPage =
    search !== ""
      ? Math.ceil((searchUsers?.count ?? PAGE_SIZE) / PAGE_SIZE)
      : Math.ceil((allUsers?.count ?? PAGE_SIZE) / PAGE_SIZE);

  const isLoading = search !== "" ? isLoadingSearch : isLoadingAll;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 max-sm:flex-col max-sm:items-start">
        <div className="text-xl font-semibold md:text-2xl">使用者管理</div>
        <div className="flex flex-1 items-center justify-end gap-2">
          <Input
            placeholder="搜尋使用者..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-64"
          />
        </div>
      </div>
      {/* Desktop Table View */}
      <div className="border-surface-2 bg-surface-1 hidden rounded-xl border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12"></TableHead>
              <TableHead>名稱</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>狀態</TableHead>
              <TableHead>建立時間</TableHead>
              <TableHead className="w-[100px] text-center">動作</TableHead>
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
                      <Skeleton className="h-4 w-32" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-48" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-16" />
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
              users?.map((user: User) => (
                <TableRow key={user.uid}>
                  <TableCell>
                    <Avatar>
                      <AvatarImage src={user.avatar_uri} alt={user.name} />
                      <AvatarFallback>{user.name[0]}</AvatarFallback>
                    </Avatar>
                  </TableCell>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Badge variant={user.enable ? "default" : "destructive"}>
                      {user.enable ? "啟用" : "停用"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {new Date(user.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-center">
                    <Button asChild variant="ghost" size="icon">
                      <Link href={`/dashboard/users/${user.uid}`}>
                        <Eye className="size-4" />
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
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
                  <div className="min-w-0 flex-1 space-y-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <Skeleton className="ml-2 h-8 w-8 shrink-0 rounded-md" />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </div>
            ))}
          </>
        ) : users && users.length > 0 ? (
          users.map((user: User) => (
            <div
              key={user.uid}
              className="border-surface-2 bg-surface-1 rounded-xl border p-4"
            >
              <div className="mb-3 flex items-start gap-3">
                <Avatar className="h-12 w-12 shrink-0">
                  <AvatarImage src={user.avatar_uri} alt={user.name} />
                  <AvatarFallback className="text-base">
                    {user.name[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-base font-semibold">
                    {user.name}
                  </div>
                  <div className="text-muted-foreground truncate text-sm">
                    {user.email}
                  </div>
                </div>
                <Button
                  asChild
                  variant="ghost"
                  size="icon"
                  className="ml-2 shrink-0"
                >
                  <Link href={`/dashboard/users/${user.uid}`}>
                    <Eye className="size-4" />
                  </Link>
                </Button>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Badge
                    variant={user.enable ? "default" : "destructive"}
                    className="text-xs"
                  >
                    {user.enable ? "啟用" : "停用"}
                  </Badge>
                </div>
                <div className="text-muted-foreground">
                  建立時間：{new Date(user.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="border-surface-2 bg-surface-1 text-muted-foreground rounded-xl border p-8 text-center">
            找不到符合的使用者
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
