"use client";
import { useState } from "react";
import {
  useDailyCheckin,
  useUserCoinBalance,
  useDailyCheckinInfo,
} from "@/hooks/useAPI";
import { Calendar, Badge, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import useJWT from "@/hooks/useJWT";
import { Skeleton } from "@/components/ui/skeleton";
import ConfettiExplosion from "react-confetti-blast";
import FeatureCard from "./FeatureCard";

export default function CheckinCard() {
  const { jwt } = useJWT();
  const [showConfetti, setShowConfetti] = useState(false);

  // 僅登入時啟用
  const {
    data: balanceData,
    isLoading: isBalanceLoading,
    error: balanceError,
  } = useUserCoinBalance({ enabled: !!jwt });

  const { mutate: checkIn, isPending: isCheckinPending } = useDailyCheckin({
    enabled: !!jwt,
  });

  const {
    data: checkinInfo,
    isLoading: isCheckinInfoLoading,
    error: checkinInfoError,
  } = useDailyCheckinInfo({ enabled: !!jwt });

  const canCheckinToday = checkinInfo
    ? !checkinInfo.today_already_checkedin
    : false;

  const handleCheckin = () => {
    if (!canCheckinToday) {
      toast.info("今日已完成簽到");
      return;
    }
    checkIn(undefined, {
      onSuccess: () => {
        setShowConfetti(true);
      },
      onError: (err) => {
        console.error(err);
        toast.error("簽到未完成", {
          description: "您可能已簽到過，或系統暫時異常",
        });
      },
    });
  };

  const BalanceMeta = () => {
    if (isBalanceLoading) return <Skeleton className="h-5 w-16" />;
    if (balanceError || !balanceData)
      return <span className="text-red-300">讀取失敗</span>;

    if (balanceData.balance <= 0) {
      return null;
    }
    return (
      <span className="inline-flex items-center gap-0.5 font-medium">
        <img src="/favicon.ico" className="size-4 dark:invert" alt="flower" />
        {balanceData.balance.toLocaleString()}
      </span>
    );
  };

  const displayCheckinStatus = () => {
    if (isCheckinInfoLoading) {
      return <>載入中…</>;
    }
    if (checkinInfoError) {
      return "讀取失敗";
    }
    if (isCheckinPending) {
      return <>處理中…</>;
    }
    return canCheckinToday ? "簽到" : "今日已完成";
  };

  if (!jwt) return null;

  return (
    <FeatureCard
      icon={<Calendar className="h-6 w-6" />}
      title="每日簽到"
      subtitle="解鎖更多內容"
      meta={<BalanceMeta />}
      cta={
        <Button
          onClick={handleCheckin}
          disabled={
            isCheckinPending ||
            isBalanceLoading ||
            isCheckinInfoLoading ||
            !canCheckinToday
          }
          className="w-full rounded-lg"
          size="lg"
        >
          <div className="flex items-center justify-center gap-2">
            {canCheckinToday ? (
              <Badge className="h-5 w-5" />
            ) : (
              <BadgeCheck className="h-5 w-5" />
            )}
            {displayCheckinStatus()}
          </div>
          {showConfetti && (
            <ConfettiExplosion
              force={0.4}
              particleCount={30}
              particleSize={8}
              width={300}
              onComplete={() => setShowConfetti(false)}
            />
          )}
        </Button>
      }
    >
      每日完成簽到可獲得花花，作為平台內的內容解鎖與活動使用。
    </FeatureCard>
  );
}
