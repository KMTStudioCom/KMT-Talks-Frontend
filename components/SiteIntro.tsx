"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { motion, useMotionValue, animate } from "motion/react";
import {
  Search,
  PlayCircle,
  TrendingUp,
  ShieldCheck,
  Users,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  useIsClient,
  useLocalStorage,
  useInterval,
  useResizeObserver,
} from "usehooks-ts";

type SiteIntroSection = {
  id: string;
  title: string;
  items: string[];
};

type SiteIntroDoc = {
  updatedAt: string;
  sections: SiteIntroSection[];
};

const fallbackDoc: SiteIntroDoc = {
  updatedAt: new Date().toISOString(),
  // 以「對使用者的好處」為導向的內容（非功能清單）
  sections: [
    {
      id: "discover",
      title: "更快找到對的內容",
      items: [
        "首頁與導覽清晰，幫你迅速理解有哪些內容值得一看",
        "以學習目標為導向的整理，減少搜尋與比較的時間",
      ],
    },
    {
      id: "learn",
      title: "學習體驗順暢",
      items: [
        "專注不分心的播放體驗，理解更完整、更連貫",
        "跨裝置皆可流暢使用，通勤、在家都能延續學習",
      ],
    },
    {
      id: "progress",
      title: "持續精進更有感",
      items: [
        "快速回到上次看到的重點，不必重新找進度",
        "常用內容觸手可及，讓學習變成穩定習慣",
      ],
    },
    {
      id: "trust",
      title: "資訊可靠、安心使用",
      items: [
        "內容來源清楚、品質把關，省去自行篩選的成本",
        "隱私與資料安全重視，使用更放心",
      ],
    },
    {
      id: "co-create",
      title: "與社群共創價值",
      items: [
        "你的經驗能幫助更多人，讓知識影響更大的社群",
        "透明與尊重的合作方式，讓貢獻被看見",
      ],
    },
  ],
};

/**
 * 輪播：以「使用者好處」呈現的重點介紹（含 lucide-react icons）
 * - 自動播放、拖曳切換、鍵盤左右鍵切換
 * - ARIA 可及性：carousel 區域、每張投影片的群組標示與序號
 */
function BenefitCarousel({ sections }: { sections: SiteIntroSection[] }) {
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = React.useState(true);
  const [isDragging, setIsDragging] = React.useState(false);

  // 使用 useResizeObserver 監測容器寬度
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [slideWidth, setSlideWidth] = React.useState(0);

  // 初始化一次寬度
  React.useLayoutEffect(() => {
    const el = containerRef.current;
    if (el) setSlideWidth(el.clientWidth || 0);
  }, []);

  // 監聽元素尺寸變化（usehooks-ts）
  // 註：不同版本的 useResizeObserver 參數簽章略有差異，這裡以物件參數呼叫並以 any 對齊。
  useResizeObserver({
    ref: containerRef,
    onResize: (entry: any) => {
      setSlideWidth(entry.contentRect.width);
    },
  } as any);

  // 每張投影片位移控制
  const x = useMotionValue(0);

  // 自動播放（以 delay=null 方式暫停/啟動）
  useInterval(
    () => {
      setCurrentIndex((i) => (i + 1) % sections.length);
    },
    !isDragging && isAutoPlaying && slideWidth > 0 && sections.length > 1
      ? 4500
      : null,
  );

  // 依 index 與寬度位移
  React.useEffect(() => {
    animate(x, -currentIndex * slideWidth, {
      type: "spring",
      stiffness: 320,
      damping: 30,
      mass: 0.8,
    });
  }, [currentIndex, slideWidth, x]);

  const iconFor = (id: string) => {
    switch (id) {
      case "discover":
        return (
          <Search
            className="size-10 text-blue-600 dark:text-blue-400"
            aria-hidden="true"
          />
        );
      case "learn":
        return (
          <PlayCircle
            className="size-10 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
        );
      case "progress":
        return (
          <TrendingUp
            className="size-10 text-violet-600 dark:text-violet-400"
            aria-hidden="true"
          />
        );
      case "trust":
        return (
          <ShieldCheck
            className="size-10 text-amber-600 dark:text-amber-400"
            aria-hidden="true"
          />
        );
      case "co-create":
        return (
          <Users
            className="size-10 text-rose-600 dark:text-rose-400"
            aria-hidden="true"
          />
        );
      default:
        return (
          <Users
            className="size-10 text-zinc-600 dark:text-zinc-300"
            aria-hidden="true"
          />
        );
    }
  };

  const goTo = (index: number, manual = true) => {
    const next = Math.max(0, Math.min(sections.length - 1, index));
    if (manual) setIsAutoPlaying(false);
    setCurrentIndex(next);
    if (manual) {
      // 若手動切換，過一段時間再恢復自動播放
      setTimeout(() => setIsAutoPlaying(true), 5000);
    }
  };

  const onKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(currentIndex - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(currentIndex + 1);
    }
  };

  const onDragStart = () => {
    setIsAutoPlaying(false);
    setIsDragging(true);
  };
  const onDragEnd = (_: any, info: any) => {
    const offsetX = info?.offset?.x ?? 0;
    const velocityX = info?.velocity?.x ?? 0;
    const distanceThreshold = Math.max(60, slideWidth * 0.15);
    const velocityThreshold = 500;

    let next = currentIndex;
    if (
      Math.abs(offsetX) > distanceThreshold ||
      Math.abs(velocityX) > velocityThreshold
    ) {
      if (offsetX < 0 && currentIndex < sections.length - 1) {
        next = currentIndex + 1;
      } else if (offsetX > 0 && currentIndex > 0) {
        next = currentIndex - 1;
      }
    }
    setCurrentIndex(next);
    setIsDragging(false);

    // 恢復自動播放
    setTimeout(() => setIsAutoPlaying(true), 3000);
  };

  return (
    <div
      className="relative w-full"
      role="region"
      aria-roledescription="carousel"
      aria-label="網站特點重點"
      onKeyDown={onKeyDown}
    >
      <div
        ref={containerRef}
        className="relative rounded-md select-none"
        style={{ touchAction: "pan-y" }}
      >
        <motion.div
          className="flex"
          style={{ x }}
          drag="x"
          dragConstraints={{
            left: -Math.max(0, slideWidth * (sections.length - 1)),
            right: 0,
          }}
          dragElastic={0.1}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          whileDrag={{ scale: 0.98, cursor: "grabbing" }}
        >
          {sections.map((s, idx) => (
            <div
              key={s.id ?? idx}
              className="flex-shrink-0 px-1"
              style={{ width: slideWidth || "100%" }}
              role="group"
              aria-label={`${s.title}（${idx + 1}/${sections.length}）`}
            >
              <div className="bg-surface-1 rounded-md p-4 sm:p-5">
                <div className="mb-4 flex items-center justify-center">
                  {iconFor(s.id)}
                </div>
                <h3 className="mb-1 text-center text-base font-semibold">
                  {s.title}
                </h3>
                <div className="flex items-center gap-2 text-center"></div>
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {(s.items ?? []).map((it, i) => (
                    <li key={i}>{it}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* 控制列 */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => goTo(currentIndex - 1)}
          className="border-surface-3 bg-surface-2 hover:bg-surface-3 inline-flex items-center justify-center rounded-full border p-2 text-zinc-700 transition disabled:cursor-not-allowed disabled:opacity-50 dark:text-zinc-200"
          aria-label="上一則介紹"
          disabled={currentIndex === 0 || isDragging}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>

        <div className="flex items-center justify-center gap-2">
          {sections.map((_, i) => {
            const active = i === currentIndex;
            return (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                className={`h-2 rounded-full transition-all ${active ? "w-6 bg-zinc-800 dark:bg-zinc-100" : "w-2 bg-zinc-300 dark:bg-zinc-600"}`}
                aria-label={`切換至第 ${i + 1} 則`}
                aria-pressed={active}
                disabled={isDragging}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => goTo(currentIndex + 1)}
          className="border-surface-3 bg-surface-2 hover:bg-surface-3 inline-flex items-center justify-center rounded-full border p-2 text-zinc-700 transition disabled:cursor-not-allowed disabled:opacity-50 dark:text-zinc-200"
          aria-label="下一則介紹"
          disabled={currentIndex === sections.length - 1 || isDragging}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function useSiteIntro() {
  const isClient = useIsClient();
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [doc, setDoc] = React.useState<SiteIntroDoc | null>(null);

  // 使用 useLocalStorage 管理是否看過（維持 'true'/'false' 字串以相容既有資料）
  const [siteIntroSeen, setSiteIntroSeen, removeSiteIntroSeen] =
    useLocalStorage<string>("siteIntroSeen", "false");

  React.useEffect(() => {
    if (!isClient) return;
    if (siteIntroSeen === "true") {
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function load() {
      try {
        // 此處可擴充遠端讀取邏輯，暫以 fallbackDoc
        if (!cancelled) {
          setDoc(fallbackDoc);
          setOpen(true);
        }
      } catch {
        if (!cancelled) {
          setDoc(fallbackDoc);
          setOpen(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [isClient, siteIntroSeen]);

  const markSeen = React.useCallback(() => {
    try {
      setSiteIntroSeen("true");
    } catch {
      // ignore quota or privacy errors
    }
    setOpen(false);
  }, [setSiteIntroSeen]);

  const resetSeen = React.useCallback(() => {
    try {
      removeSiteIntroSeen();
    } catch {
      // ignore
    }
  }, [removeSiteIntroSeen]);

  return {
    open,
    setOpen,
    loading,
    doc,
    markSeen,
    resetSeen,
  };
}

type SiteIntroDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  doc: SiteIntroDoc | null;
};

export function SiteIntroDialog({
  open,
  onOpenChange,
  onConfirm,
  doc,
}: SiteIntroDialogProps) {
  const sections = doc?.sections ?? fallbackDoc.sections;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-balance">歡迎來到 KMT Talks</DialogTitle>
          <DialogDescription>立刻開始你的學習之旅！</DialogDescription>
        </DialogHeader>

        <div className="w-full max-w-full overflow-hidden px-6">
          <BenefitCarousel sections={sections} />
        </div>

        <DialogFooter className="p-6 pt-0">
          <Button
            type="button"
            onClick={onConfirm}
            aria-label="了解，關閉介紹"
            className="w-full sm:w-auto"
          >
            了解了
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/**
 * 掛載到根布局的可重用元件：
 * - Sequential Thinking 流程：
 *   1) 檢查 localStorage siteIntroSeen
 *   2) 讀取最新特點資料（/site-intro.json）
 *   3) 渲染 Dialog
 *   4) 關閉後寫入 siteIntroSeen=true
 */
export default function SiteIntroMount() {
  const { open, setOpen, loading, doc, markSeen } = useSiteIntro();

  if (loading) return null;

  return (
    <SiteIntroDialog
      open={open}
      onOpenChange={(next) => {
        // 任何關閉行為（含 ESC / 點擊關閉鈕 / 點遮罩）一律視為「已看過」
        if (!next) {
          markSeen();
        } else {
          setOpen(next);
        }
      }}
      onConfirm={markSeen}
      doc={doc}
    />
  );
}
