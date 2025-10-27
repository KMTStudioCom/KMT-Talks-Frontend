"use client";

import { useCourseInfo } from "@/hooks/useAPI";
import { LockIcon, Check, Loader2 } from "lucide-react";
import Link from "next/link";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "./ui/label";
import { useState, useEffect } from "react";
import {
  useCoupon,
  useUnlockCourse,
  CouponData,
  useUserCoinBalance,
} from "@/hooks/useAPI";
import useJWT from "@/hooks/useJWT";
import { toast } from "sonner";

export default function UnlockCourse({ courseId }: { courseId: number }) {
  const { jwt } = useJWT();
  const { data: courseInfo } = useCourseInfo(courseId);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<CouponData | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [isCheckingCoupon, setIsCheckingCoupon] = useState(false);
  const [checkCouponEnabled, setCheckCouponEnabled] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const basePrice = 100;

  const {
    data: balanceData,
    isLoading: isBalanceLoading,
    error: balanceError,
  } = useUserCoinBalance({ enabled: !!jwt });

  const { mutate: unlockCourseMutation, isPending: isUnlockingCourse } =
    useUnlockCourse();

  const {
    data: couponData,
    isLoading: isCouponLoading,
    isError: isCouponError,
    error: couponHookError,
    refetch: refetchCoupon,
  } = useCoupon(couponCode);

  const handleCheckCoupon = () => {
    if (!couponCode.trim()) {
      setCouponError("請輸入折價券代碼");
      setAppliedCoupon(null);
      setCheckCouponEnabled(false);
      return;
    }
    setCouponError(null);
    setAppliedCoupon(null);
    setIsCheckingCoupon(true);
    setCheckCouponEnabled(true);
    refetchCoupon();
  };

  useEffect(() => {
    if (checkCouponEnabled && !isCouponLoading) {
      setIsCheckingCoupon(false);

      if (isCouponError) {
        let errorMessage = "驗證折價券時發生錯誤";
        if (couponHookError instanceof Error) {
          if (
            couponHookError.message.includes("404") ||
            couponHookError.message.toLowerCase().includes("not found")
          ) {
            errorMessage = "無效的折價券代碼";
          } else {
            errorMessage = couponHookError.message;
          }
        }
        setCouponError(errorMessage);
        setAppliedCoupon(null);
      } else if (couponData) {
        if (!couponData.is_active) {
          setCouponError("此折價券已停用");
          setAppliedCoupon(null);
        } else if (new Date(couponData.valid_until) < new Date()) {
          setCouponError("此折價券已過期");
          setAppliedCoupon(null);
        } else {
          setAppliedCoupon(couponData);
          setCouponError(null);
          toast.success(`已套用折價券：${couponData.name}`);
        }
      }

      setCheckCouponEnabled(false);
    }
  }, [
    checkCouponEnabled,
    isCouponLoading,
    isCouponError,
    couponData,
    couponHookError,
  ]);

  const calculateDiscount = () => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.coupon_type === "exact_amount" && appliedCoupon.amount) {
      return appliedCoupon.amount;
    }
    if (
      appliedCoupon.coupon_type === "percentage" &&
      appliedCoupon.percentage
    ) {
      const numericBasePrice = Number(basePrice) || 0;
      return Math.floor(numericBasePrice * (appliedCoupon.percentage / 100));
    }
    if (appliedCoupon.coupon_type === "full_order") {
      const numericBasePrice = Number(basePrice) || 0;
      return numericBasePrice;
    }
    return 0;
  };

  const discountAmount = calculateDiscount();
  const finalPrice = Math.max(0, (Number(basePrice) || 0) - discountAmount);

  const handleUnlockCourse = () => {
    if (!jwt) {
      toast.error("請先登入");
      return;
    }
    if (isBalanceLoading) {
      toast.info("餘額載入中，請稍候");
      return;
    }
    if (balanceError || !balanceData) {
      toast.error("無法讀取餘額，請稍後再試");
      return;
    }
    if (balanceData.balance < finalPrice) {
      toast.error(`餘額不足，需要 ${finalPrice} 花花`);
      return;
    }
    unlockCourseMutation(
      { courseId },
      {
        onSuccess: (data) => {
          if (data.success) {
            setDialogOpen(false);
          } else {
            toast.error(
              `解鎖失敗: ${data.detail || data.error_code || "請稍後再試"}`,
            );
          }
        },
        onError: (error) => {
          toast.error(
            `解鎖失敗: ${error.message || "請檢查網路連線或稍後再試"}`,
          );
        },
      },
    );
  };

  useEffect(() => {
    setAppliedCoupon(null);
    setCouponError(null);
    setCheckCouponEnabled(false);
    setIsCheckingCoupon(false);
  }, [couponCode]);

  return (
    <motion.div
      className="flex h-full flex-col items-center justify-center gap-1 sm:h-auto sm:gap-2 sm:px-6 sm:py-10"
      initial={{ y: 10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <LockIcon size={48} className="hidden sm:block" />
      <LockIcon size={32} className="block sm:hidden" />
      <div className="text-center text-lg font-semibold tracking-wide text-balance sm:text-2xl">
        您尚未解鎖此課程
      </div>
      <div className="text-center text-sm text-balance sm:text-base">
        解鎖課程後即可觀賞該課程的完整內容！
      </div>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild>
          <Button className="mt-2 bg-transparent" variant="outline">
            解鎖課程
          </Button>
        </DialogTrigger>
        <DialogContent className="gap-0 p-0">
          <DialogHeader className="p-4">
            <DialogTitle>解鎖課程</DialogTitle>
          </DialogHeader>
          <div className="border-border border-t dark:opacity-20"></div>
          <div className="p-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="coupon-code">折價券（選填）</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="coupon-code"
                  type="text"
                  placeholder="請輸入折價券代碼"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  disabled={isCheckingCoupon || isUnlockingCourse}
                />
                <Button
                  variant="outline"
                  onClick={handleCheckCoupon}
                  disabled={
                    !couponCode.trim() || isCheckingCoupon || isUnlockingCourse
                  }
                >
                  {isCheckingCoupon ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Check size={16} />
                  )}
                </Button>
              </div>
              {couponError && (
                <p className="text-sm text-red-500">{couponError}</p>
              )}
              {!couponError && !appliedCoupon && !isCheckingCoupon && (
                <div className="text-sm text-gray-500">
                  若您擁有折價券，請輸入折價券代碼，即可享受折扣優惠！
                </div>
              )}
              {appliedCoupon && (
                <p className="text-sm text-green-600">
                  已套用：{appliedCoupon.name}
                </p>
              )}
            </div>
          </div>
          <div className="border-border border-t border-dashed dark:opacity-20"></div>
          <DialogDescription className="flex flex-col gap-2 p-4">
            <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
              <div className="">{courseInfo?.name ?? "課程項目"}</div>
              <div className="flex shrink-0 items-center gap-1">
                <motion.div
                  animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    repeatDelay: 3,
                  }}
                >
                  <img
                    src="/favicon.ico"
                    className="size-4 dark:invert"
                    alt="flower"
                  />
                </motion.div>
                {basePrice}
              </div>
            </div>
            {appliedCoupon && (
              <>
                <div className="flex justify-between">
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    折價券 - {appliedCoupon.name}
                  </div>
                  <div className="flex items-center gap-1 text-sm text-red-500">
                    <motion.div
                      animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        repeatDelay: 3,
                      }}
                    >
                      <img
                        src="/favicon.ico"
                        className="size-4 dark:invert"
                        alt="flower"
                      />
                    </motion.div>
                    - {discountAmount}{" "}
                  </div>
                </div>
                <div className="border-border my-2 border-t border-dashed dark:opacity-20"></div>
                <div className="flex justify-between font-semibold text-gray-700 dark:text-gray-300">
                  <div>合計</div>
                  <div className="flex items-center gap-1">
                    <motion.div
                      animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        repeatDelay: 3,
                      }}
                    >
                      <img
                        src="/favicon.ico"
                        className="size-4 dark:invert"
                        alt="flower"
                      />
                    </motion.div>
                    {finalPrice}
                  </div>
                </div>
              </>
            )}
          </DialogDescription>

          {balanceData?.balance === 0 && (
            <>
              <div className="border-border border-t dark:opacity-20"></div>
              <div className="bg-red-50 px-4 py-2 text-center text-sm text-red-500 dark:bg-red-900/20">
                您的花花不足，無法解鎖本課程，請在
                <Link href="/" className="mx-0.5 underline hover:opacity-80">
                  首頁
                </Link>
                簽到即可免費獲得花花！
              </div>
            </>
          )}
          <div className="border-border border-t dark:opacity-20"></div>
          <DialogFooter className="p-4">
            <DialogClose asChild>
              <Button variant="outline" disabled={isUnlockingCourse}>
                取消
              </Button>
            </DialogClose>
            <Button
              onClick={handleUnlockCourse}
              disabled={
                !jwt ||
                isUnlockingCourse ||
                isBalanceLoading ||
                !!balanceError ||
                !balanceData
              }
            >
              {isUnlockingCourse ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {isUnlockingCourse ? "處理中..." : "解鎖課程"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
