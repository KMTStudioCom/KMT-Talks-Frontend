"use client";
import { useTransactions, TransactionData } from "@/hooks/useAPI";
import useJWT from "@/hooks/useJWT";
import Login from "@/components/Login";
import Loader from "@/components/Loader";
import UserName from "@/components/UserName";
import { motion } from "motion/react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import Pagination from "@/components/Pagination";
import TransactionItem from "@/components/TransactionItem"; // Import the new component
import { getColorFromUid } from "@/lib/utils";

const PAGE_SIZE = 10; // Define how many transactions per page

export default function TransactionsPage() {
  const { jwtData } = useJWT();
  const [page, setPage] = useState(1);
  const { data: transactionsResponse, isPending } = useTransactions(
    "me",
    page,
    PAGE_SIZE,
  );

  // 根據用戶 UID 獲取固定顏色
  const userColor = jwtData ? getColorFromUid(jwtData.uid) : "#db2777";

  const count = transactionsResponse?.count ?? 0;
  const maxPage = Math.ceil(count / PAGE_SIZE);

  return jwtData ? (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="shadow-simple bg-surface-1 mx-auto max-w-[min(512px,95vw)] rounded-3xl"
      style={
        {
          "--user-color": userColor,
        } as React.CSSProperties
      }
    >
      {/* Header Section - Similar to user page but adapted for transactions */}
      <div className="bg-sprinkles flex items-center justify-between rounded-t-3xl bg-[var(--user-color)] p-4">
        <Link
          href="/user"
          className="rounded-full p-2 text-white/90 transition-colors hover:bg-white/10 active:bg-white/20"
          aria-label="返回使用者頁面"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="flex flex-col items-center">
          <div className="flex-1 text-2xl font-semibold tracking-wide text-white/95">
            <UserName />
          </div>
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="text-sm font-semibold text-white/80"
          >
            交易紀錄
          </motion.div>
        </div>
        {/* Placeholder for potential right-side actions */}
        <div className="w-8"></div>
      </div>

      {/* Transaction List Section */}

      <div className="flex flex-col gap-2 p-4">
        {isPending && <Loader />}
        {transactionsResponse?.data &&
          transactionsResponse.data.map((tx: TransactionData) => (
            // Use the TransactionItem component, passing tx as prop
            <TransactionItem key={tx.txid} tx={tx} />
          ))}
        {/* No Transactions Message */}
        {!isPending && !transactionsResponse?.data?.length && (
          <div className="p-3 text-center text-sm text-[var(--user-color)]/80 dark:text-[var(--user-color)]/70">
            您目前沒有任何交易紀錄
          </div>
        )}
      </div>
      {/* Pagination Controls */}
      {!isPending && maxPage > 1 && (
        <div className="flex justify-center py-4">
          <Pagination
            color="primary" // Or choose another color theme if needed
            page={page}
            total={maxPage}
            onChange={setPage}
          />
        </div>
      )}
    </motion.div>
  ) : (
    <Login />
  );
}
