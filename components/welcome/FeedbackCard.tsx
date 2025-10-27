"use client";
import FeatureCard from "./FeatureCard";
import { Button } from "@/components/ui/button";
import { MessageSquare, ExternalLink } from "lucide-react";

export default function FeedbackCard() {
  return (
    <FeatureCard
      icon={<MessageSquare className="h-6 w-6" />}
      title="意見回饋"
      subtitle="分享您的使用體驗、建議或遇到的問題"
      cta={
        <Button asChild size="lg" className="w-full rounded-lg">
          <a
            href="https://docs.google.com/forms/d/e/1FAIpQLSeVjK39cLEhtqT_chn1dTEyEeDHh11Y1VM_rqe3MDr6TKpmKg/formResponse"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2"
          >
            填寫回饋表單
            <ExternalLink className="h-4 w-4" />
          </a>
        </Button>
      }
    >
      我們重視你的每一則意見，幫助我們持續優化平台體驗。
    </FeatureCard>
  );
}
