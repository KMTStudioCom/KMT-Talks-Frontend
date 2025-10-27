"use client";
import { useState, use } from "react";
import { useUserInfo, useTransactions, TransactionData } from "@/hooks/useAPI";
import Error from "@/components/Error";
import Loader from "@/components/Loader";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import KeyValue from "@/components/KeyValue";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import Pagination from "@/components/Pagination"; // Import Pagination
import { Skeleton } from "@/components/ui/skeleton"; // Import Skeleton
import { ArrowLeft, TicketSlash } from "lucide-react";
import TransactionItem from "@/components/TransactionItem"; // Reuse TransactionItem for consistency

const TRANSACTIONS_PAGE_SIZE = 15;
export default function UserDetailPage(props: {
  params: Promise<{
    id: string;
  }>;
}) {
  const params = use(props.params);
  const userId = params.id;
  const [page, setPage] = useState(1);

  const {
    data: userInfo,
    isPending: userInfoPending,
    error: userInfoError,
  } = useUserInfo(userId);

  const {
    data: transactionsResponse,
    isPending: transactionsPending,
    error: transactionsError,
  } = useTransactions(userId, page, TRANSACTIONS_PAGE_SIZE);

  const transactions = transactionsResponse?.data ?? [];
  const count = transactionsResponse?.count ?? 0;
  const maxPage = Math.ceil(count / TRANSACTIONS_PAGE_SIZE);

  const isLoading = userInfoPending || transactionsPending;
  const isError = userInfoError || transactionsError;

  return (
    <div>
      {/* Main container splitting info and transactions */}
      <div className="-m-4 flex h-full border-l border-gray-200 max-sm:flex-col dark:border-gray-800">
        {/* User Info Section (Left/Top) */}
        <div className="flex w-full max-w-full flex-col overflow-y-auto border-gray-200 bg-surface-1 px-4 py-2 max-sm:border-b sm:h-screen sm:w-[300px] sm:border-r md:w-[350px] dark:border-gray-800">
          <Button
            asChild
            size="sm"
            variant="outline"
            className="mb-4 w-full shrink-0 rounded-xl"
          >
            <Link href={`/dashboard/users`}>
              <ArrowLeft size={20} className="mr-2" />
              返回使用者列表
            </Link>
          </Button>

          {userInfoPending ? (
            <div className="flex flex-col items-center space-y-4">
              <Skeleton className="size-24 rounded-full" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ) : userInfo ? (
            <div className="flex flex-col items-center">
              <Avatar className="mb-3 size-24">
                <AvatarImage src={userInfo.avatar_uri} alt={userInfo.name} />
                <AvatarFallback>{userInfo.name?.[0]}</AvatarFallback>
              </Avatar>
              <h1 className="mb-1 text-xl font-semibold tracking-tighter text-slate-800 dark:text-slate-200">
                {userInfo.name}
              </h1>
              <p className="text-muted-foreground mb-4 text-sm">
                {userInfo.email}
              </p>
              <div className="w-full space-y-2">
                <KeyValue label="UID">{userInfo.uid}</KeyValue>
                <KeyValue label="狀態">
                  <Badge variant={userInfo.enable ? "default" : "destructive"}>
                    {userInfo.enable ? "啟用" : "停用"}
                  </Badge>
                </KeyValue>
                <KeyValue label="建立時間">
                  {new Date(userInfo.created_at).toLocaleString()}
                </KeyValue>
                {/* Add more user details here if needed */}
              </div>
              {/* Add User Actions/Edit Button here if needed */}
            </div>
          ) : (
            <div className="text-muted-foreground text-center">
              找不到使用者
            </div>
          )}
        </div>

        {/* Transactions Section (Right/Bottom) */}
        <div className="w-full sm:max-h-screen sm:overflow-y-auto">
          <div className="p-4">
            <h2 className="mb-4 text-lg font-semibold">交易紀錄</h2>
            {transactionsPending ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full rounded-xl" />
                ))}
              </div>
            ) : transactionsError ? (
              <div className="text-destructive text-center">載入交易失敗</div>
            ) : transactions.length > 0 ? (
              <div className="flex flex-col gap-2">
                {transactions.map((tx: TransactionData) => (
                  <TransactionItem key={tx.txid} tx={tx} />
                ))}
              </div>
            ) : (
              <div className="my-8 flex flex-col items-center justify-center gap-2 text-center text-slate-600 dark:text-slate-400">
                <TicketSlash size={48} strokeWidth={1.5} />
                <div className="text-xl font-medium">此使用者沒有交易紀錄</div>
              </div>
            )}

            {/* Pagination for Transactions */}
            {!transactionsPending && maxPage > 1 && (
              <div className="mt-4 flex justify-center">
                <Pagination
                  color="secondary"
                  page={page}
                  total={maxPage}
                  onChange={setPage}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Overall Loading/Error States */}
      {isLoading && !userInfo && <Loader />}
      {isError && <Error />}
    </div>
  );
}
