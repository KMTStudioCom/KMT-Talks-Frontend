"use client";
import { TransactionData, useCourseInfo } from "@/hooks/useAPI";
import Link from "next/link";
import { Skeleton } from "./ui/skeleton"; // Assuming Skeleton component exists
import useJWT from "@/hooks/useJWT";

interface TransactionItemProps {
  tx: TransactionData;
}

function TransactionItem({ tx }: TransactionItemProps) {
  const { jwtData } = useJWT();

  // Extract course ID and tx type from transaction data
  const courseId = tx.data?.course_id;
  const txType = tx.data?.tx_type;

  // Fetch course info only if courseId is present
  const { data: courseInfo, isLoading: isCourseLoading } = useCourseInfo(
    courseId,
    {
      enabled: !!courseId, // Only enable query if courseId exists
    },
  );

  // Determine description based on tx type or course info
  const description =
    txType === "daily_checkin"
      ? "每日簽到"
      : courseInfo?.name || `交易 ${tx.txid.substring(0, 6)}...`;

  // Only link to course if it's a course transaction
  const linkHref =
    courseInfo && txType !== "daily_checkin"
      ? `/course/${courseId}`
      : undefined;

  // Determine if the transaction is income (to user) or expense (from user)
  const isIncome = jwtData && tx.to === jwtData.uid;
  const sign = tx.value === 0 ? "" : isIncome ? "+" : "-";

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-slate-200/50 p-2 px-4 sm:flex-row sm:gap-4 dark:border-slate-700/50 dark:bg-gray-800">
      {/* Transaction Details */}
      <div className="flex w-full flex-col">
        <div className="flex justify-between">
          {isCourseLoading ? (
            <Skeleton className="mb-1 h-5 w-3/4" />
          ) : linkHref ? (
            <Link
              href={linkHref}
              className="font-semibold text-slate-800 hover:underline dark:text-slate-100"
            >
              {description}
            </Link>
          ) : (
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {description}
            </span>
          )}
        </div>
        <div className="text-sm text-pink-500 dark:text-pink-400">
          {new Date(tx.created_at).toLocaleString("zh-TW")}
        </div>
      </div>
      <div className="flex items-center gap-1 text-pink-600 dark:text-pink-300">
        <img src="/favicon.ico" className="size-4" alt="花" />
        <span>
          {sign}
          {tx.value.toLocaleString()}
        </span>
        {tx.original_value && tx.original_value !== tx.value && (
          <span className="ml-1 text-xs text-slate-500 line-through dark:text-slate-400">
            {tx.original_value.toLocaleString()}
          </span>
        )}
        {tx.coupon && (
          <span className="ml-2 rounded-sm bg-teal-100 px-1.5 py-0.5 text-xs text-teal-700 dark:bg-teal-900 dark:text-teal-300">
            券: {tx.coupon}
          </span>
        )}
      </div>
    </div>
  );
}

export default TransactionItem;
