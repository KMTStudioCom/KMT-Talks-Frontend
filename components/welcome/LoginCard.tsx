"use client";
import FeatureCard from "./FeatureCard";
import { Button } from "@/components/ui/button";
import { LogIn, Gift, TrendingUp } from "lucide-react";
import { handleRedirect } from "@/lib/utils";
export default function LoginCard() {
  return (
    <FeatureCard
      icon={<LogIn className="h-6 w-6" />}
      title="加入我們"
      subtitle="解鎖更多專屬功能與高品質課程"
      cta={
        <Button
          asChild
          size="lg"
          className="w-full rounded-lg"
          onClick={() => handleRedirect()}
        >
          <button>
            <LogIn className="mr-2 h-4 w-4" />
            立即登入
          </button>
        </Button>
      }
    >
      <ul className="space-y-2 text-sm">
        <li className="flex items-center gap-2">
          <Gift className="h-4 w-4 text-amber-400" />
          每日簽到獲得花花
        </li>
        <li className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-emerald-300" />
          解鎖更多高品質課程內容
        </li>
      </ul>
    </FeatureCard>
  );
}
