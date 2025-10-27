"use client";
import { useState, useEffect, useRef } from "react";
import { motion, useMotionValue, animate } from "motion/react";

import CheckinCard from "./CheckinCard";
import FeedbackCard from "./FeedbackCard";
import SubmitCard from "./SubmitCard";
import LoginCard from "./LoginCard";
import useJWT from "@/hooks/useJWT";
import { cn } from "@/lib/utils";
function GlassCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={cn(
        `bg-surface-1 border-surface-3 relative h-full rounded-xl border`,
        "p-4 md:p-6",
        className,
      )}
      initial={{
        opacity: 0,
        scale: 1.1,
      }}
      animate={{
        opacity: 1,
        scale: 1,
      }}
      transition={{ delay: 0.15 }}
    >
      {children}
    </motion.div>
  );
}

export default function WelcomeSection() {
  const { jwt } = useJWT();
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="mb-8"
    >
      {/* 主要的歡迎區塊 */}
      <div className="border-surface-3 relative min-h-[200px] overflow-hidden rounded-2xl border bg-gradient-to-b from-white to-transparent p-6 max-md:mx-4 md:p-8 dark:from-white/10 dark:text-white">
        <div className="z-10 mb-6 flex w-full flex-col items-center gap-4 text-center md:flex-row md:text-left">
          <div className="flex-1">
            <h1 className="font-logo text-2xl">歡迎來到 KMT Talks</h1>
            <p className="max-w-2xl text-lg opacity-80">
              來自 KMT Studio 的線上課程平台，讓學習成為日常的一部分！
            </p>
          </div>
        </div>

        {/* 功能卡片區塊 - 桌面版三列，手機版輪播 */}
        <div className="hidden items-stretch gap-6 lg:grid lg:grid-cols-3">
          <GlassCard>{jwt ? <CheckinCard /> : <LoginCard />}</GlassCard>

          <GlassCard>
            <FeedbackCard />
          </GlassCard>

          <GlassCard>
            <SubmitCard />
          </GlassCard>
        </div>

        {/* 手機版輪播 */}
        <div className="lg:hidden">
          <MobileFeatureCards jwt={jwt} />
        </div>
      </div>
    </motion.div>
  );
}

/**
 * 手機版拖曳滑動輪播組件（修正像素寬度計算，避免拖曳問題）
 * - 以容器實際寬度（px）作為每張卡片寬度
 * - 拖曳結束時依距離與速度切換
 * - 拖曳時暫停自動播放
 */
function MobileFeatureCards({ jwt }: { jwt: string | null }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const cards = jwt
    ? [
        { component: CheckinCard, id: "checkin" },
        { component: FeedbackCard, id: "feedback" },
        { component: SubmitCard, id: "submit" },
      ]
    : [
        { component: LoginCard, id: "login" },
        { component: FeedbackCard, id: "feedback" },
        { component: SubmitCard, id: "submit" },
      ];

  // 每張卡片的像素寬度
  const [slideWidth, setSlideWidth] = useState(0);
  const x = useMotionValue(0);

  // 監測容器寬度（避免 window 型別問題，改用 ownerDocument.defaultView）
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => setSlideWidth(el.clientWidth);
    update();

    const win: Window | null = el.ownerDocument?.defaultView ?? null;
    let ro: any | null = null;

    if (win && typeof (win as any).ResizeObserver !== "undefined") {
      ro = new (win as any).ResizeObserver(() => update());
      ro.observe(el);
      return () => {
        ro?.disconnect?.();
      };
    } else if (win) {
      win.addEventListener("resize", update);
      return () => {
        win.removeEventListener("resize", update);
      };
    }
  }, []);

  // 自動輪播
  useEffect(() => {
    if (!isAutoPlaying || isDragging || slideWidth === 0) return;
    const id = setInterval(() => {
      setCurrentIndex((i) => (i + 1) % cards.length);
    }, 5000);
    return () => clearInterval(id);
  }, [isAutoPlaying, isDragging, cards.length, slideWidth]);

  // 依據 index 與寬度位移
  useEffect(() => {
    animate(x, -currentIndex * slideWidth, {
      type: "spring",
      stiffness: 300,
      damping: 30,
      mass: 0.8,
    });
  }, [currentIndex, slideWidth, x]);

  const goToSlide = (index: number, manual = true) => {
    if (manual) setIsAutoPlaying(false);
    setCurrentIndex(index);
    if (manual) {
      setTimeout(() => setIsAutoPlaying(true), 5000);
    }
  };

  const handleDragStart = () => {
    setIsAutoPlaying(false);
    setIsDragging(true);
  };

  const handleDragEnd = (_: any, info: any) => {
    const offsetX = info?.offset?.x ?? 0;
    const velocityX = info?.velocity?.x ?? 0;

    const distanceThreshold = Math.max(60, slideWidth * 0.15);
    const velocityThreshold = 500;

    let next = currentIndex;

    if (
      Math.abs(offsetX) > distanceThreshold ||
      Math.abs(velocityX) > velocityThreshold
    ) {
      if (offsetX < 0 && currentIndex < cards.length - 1) {
        // 向左拖曳 → 下一張
        next = currentIndex + 1;
      } else if (offsetX > 0 && currentIndex > 0) {
        // 向右拖曳 → 上一張
        next = currentIndex - 1;
      }
    }

    setCurrentIndex(next);
    setIsDragging(false);

    // 恢復自動輪播
    setTimeout(() => setIsAutoPlaying(true), 3000);
  };

  return (
    <div className="relative">
      <div
        ref={containerRef}
        className="relative select-none"
        style={{ touchAction: "pan-y" }}
      >
        <motion.div
          className="flex"
          style={{ x }}
          drag="x"
          dragConstraints={{
            left: -Math.max(0, slideWidth * (cards.length - 1)),
            right: 0,
          }}
          dragElastic={0.1}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          whileDrag={{ scale: 0.98, cursor: "grabbing" }}
        >
          {cards.map((card, index) => {
            const CardComponent = card.component;
            return (
              <div
                key={card.id}
                className="flex-shrink-0 px-2"
                style={{ width: slideWidth || "100%" }}
              >
                <motion.div
                  animate={{
                    opacity: index === currentIndex ? 1 : 0.9,
                    scale: index === currentIndex ? 1 : 0.98,
                  }}
                  transition={{ duration: 0.25 }}
                  className="h-full"
                >
                  <GlassCard>
                    {/* 移除子元件外層邊距，保證等高 */}
                    <div className="h-full [&>*]:mb-0 [&>*]:px-0">
                      <CardComponent />
                    </div>
                  </GlassCard>
                </motion.div>
              </div>
            );
          })}
        </motion.div>
      </div>

      {/* 左右切換按鈕 */}
      <div className="mt-2 flex items-center justify-between">
        <button
          onClick={() =>
            goToSlide((currentIndex - 1 + cards.length) % cards.length)
          }
          className="rounded-full bg-gray-100 p-2 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-800 dark:hover:bg-gray-700"
          disabled={currentIndex === 0 || isDragging}
        >
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        <div className="flex justify-center gap-2">
          {cards.map((_, index) => (
            <motion.button
              key={index}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentIndex
                  ? "w-6 bg-current"
                  : "w-2 bg-current opacity-25"
              }`}
              onClick={() => goToSlide(index)}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
              disabled={isDragging}
            />
          ))}
        </div>
        <button
          onClick={() => goToSlide((currentIndex + 1) % cards.length)}
          className="rounded-full bg-gray-100 p-2 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-800 dark:hover:bg-gray-700"
          disabled={currentIndex === cards.length - 1 || isDragging}
        >
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
