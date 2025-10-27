"use client";
import FeatureCard from "./FeatureCard";
import { Button } from "@/components/ui/button";
import { FileInput, ExternalLink } from "lucide-react";

export default function SubmitCard() {
  return (
    <FeatureCard
      icon={<FileInput className="h-6 w-6" />}
      title="立即投稿"
      subtitle="分享所知，放大影響。"
      cta={
        <Button asChild size="lg" className="w-full rounded-lg">
          <a
            href="https://forms.gle/Hbg5hwd5rd92oYvD6"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2"
          >
            馬上投稿
            <ExternalLink className="h-4 w-4" />
          </a>
        </Button>
      }
    >
      如果你已經準備好把自己的技能、經驗或專業知識分享給更多年輕觀眾，這裡就是你的舞台。
    </FeatureCard>
  );
}
