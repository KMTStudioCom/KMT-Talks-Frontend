"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import NumberFlow from "@number-flow/react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { VideoInfo } from "@/hooks/useAPI";
import { GripVertical, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reorder, useDragControls, useMotionValue } from "motion/react";
import MarkdownEditor from "@/components/MarkdownEditor";
import ContentThumbnailUploader from "./components/ContentThumbnailUploader";

export interface EditableVideoListProps {
  videos: VideoInfo[];
  onChange: (videos: VideoInfo[]) => void;
  contributionUid: string;
}

export default function EditableVideoList({
  videos,
  onChange,
  contributionUid,
}: EditableVideoListProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDeleteIndex, setPendingDeleteIndex] = useState<number | null>(
    null,
  );

  const stableItems = useMemo(() => videos ?? [], [videos]);

  const groupRef = useRef<HTMLDivElement | null>(null);

  const updateVideoField = useCallback(
    (index: number, field: keyof VideoInfo, value: string) => {
      const updated = [...stableItems];
      updated[index] = { ...updated[index], [field]: value } as VideoInfo;
      onChange(updated);
    },
    [onChange, stableItems],
  );

  const handleReorder = useCallback(
    (newOrder: VideoInfo[]) => {
      const renumbered = newOrder.map((item, idx) => ({
        ...item,
        video_order: idx + 1,
      }));
      onChange(renumbered);
    },
    [onChange],
  );

  const requestDelete = useCallback((index: number) => {
    setPendingDeleteIndex(index);
    setConfirmOpen(true);
  }, []);

  const confirmDelete = useCallback(() => {
    if (pendingDeleteIndex === null) return;
    const updated = [...stableItems];
    updated.splice(pendingDeleteIndex, 1);
    const renumbered = updated.map((item, idx) => ({
      ...item,
      video_order: idx + 1,
    }));
    onChange(renumbered);
    setPendingDeleteIndex(null);
    setConfirmOpen(false);
  }, [onChange, pendingDeleteIndex, stableItems]);

  return (
    <div>
      <Reorder.Group
        ref={groupRef}
        as="div"
        axis="y"
        values={stableItems}
        onReorder={handleReorder}
        className="space-y-4"
      >
        {stableItems.map((video, index) => (
          <VideoItem
            key={video.file_name}
            video={video}
            index={index}
            onChangeField={updateVideoField}
            requestDelete={requestDelete}
            contributionUid={contributionUid}
          />
        ))}
      </Reorder.Group>
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認刪除影片</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDeleteIndex !== null && stableItems[pendingDeleteIndex]
                ? `確定要刪除「${
                    stableItems[pendingDeleteIndex].video_title ||
                    stableItems[pendingDeleteIndex].file_name
                  }」嗎？此操作無法復原。`
                : "此操作無法復原。"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmOpen(false)}>
              取消
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-500 text-red-50 hover:bg-red-600"
              onClick={confirmDelete}
            >
              確認刪除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

interface VideoItemProps {
  video: VideoInfo;
  index: number;
  onChangeField: (index: number, field: keyof VideoInfo, value: string) => void;
  requestDelete: (index: number) => void;
  contributionUid: string;
}

function VideoItem({
  video,
  index,
  onChangeField,
  requestDelete,
  contributionUid,
}: VideoItemProps) {
  const controls = useDragControls();
  const [isDragging, setIsDragging] = useState(false);
  const y = useMotionValue(0);
  y.on("change", (latest) => {
    setIsDragging(latest !== 0);
  });
  return (
    <Reorder.Item
      as="div"
      value={video}
      style={{ y }}
      dragListener={false}
      dragControls={controls}
      transition={{ type: "spring", stiffness: 420, damping: 32, mass: 1 }}
      className="rounded-lg"
    >
      <Card
        className={cn(
          "rounded-lg shadow-none",
          isDragging &&
            "z-20 border-transparent shadow-lg ring-2 ring-blue-500",
        )}
      >
        <CardContent className="flex gap-3 p-4">
          <div
            className={cn(
              "flex cursor-grab items-start text-zinc-500 select-none active:cursor-grabbing",
            )}
            title="拖曳以調整順序"
            onPointerDown={(e) => controls.start(e)}
            role="button"
            aria-label="Drag to reorder"
          >
            <GripVertical className="h-5 w-5" />
          </div>
          <div className="w-full space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge className="py-0">
                  #
                  <NumberFlow value={video.video_order} />
                </Badge>
                <div className="truncate text-sm tracking-tight text-zinc-500 dark:text-zinc-400">
                  {video.file_name}
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={() => requestDelete(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <div>
              <Label htmlFor={`title-${index}`} className="text-sm font-medium">
                影片標題
              </Label>
              <Input
                id={`title-${index}`}
                value={video.video_title}
                onChange={(e) =>
                  onChangeField(index, "video_title", e.target.value)
                }
                className="mt-1"
              />
            </div>
            <div>
              <Label
                htmlFor={`summary-${index}`}
                className="text-sm font-medium"
              >
                摘要
              </Label>
              <Input
                id={`summary-${index}`}
                value={video.summary || ""}
                onChange={(e) =>
                  onChangeField(index, "summary", e.target.value)
                }
                className="mt-1"
              />
            </div>
            <div>
              <Label
                htmlFor={`description-${index}`}
                className="text-sm font-medium"
              >
                描述
              </Label>
              <div className="mt-1">
                <MarkdownEditor
                  value={video.video_description}
                  onChange={(val) =>
                    onChangeField(index, "video_description", val)
                  }
                  placeholder="請輸入影片描述"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Card className="flex w-full items-start gap-2 rounded p-4">
                <ContentThumbnailUploader
                  contributionUid={contributionUid}
                  contentName={video.file_name}
                  onUploadSuccess={(data) => {
                    onChangeField(
                      index,
                      "video_thumbnail",
                      data.data.gdrive_view_link || "",
                    );
                  }}
                />
                <img
                  src={video.video_thumbnail || "/images/course-placeholder.png"}
                  alt={`thumbnail-${index}`}
                  className="border-surface-2 aspect-video w-40 rounded border object-cover"
                  onError={(e) => {
                    const t = e.currentTarget as HTMLImageElement;
                    t.onerror = null;
                    t.src = "/images/course-placeholder.png";
                  }}
                />
              </Card>
            </div>
          </div>
        </CardContent>
      </Card>
    </Reorder.Item>
  );
}
