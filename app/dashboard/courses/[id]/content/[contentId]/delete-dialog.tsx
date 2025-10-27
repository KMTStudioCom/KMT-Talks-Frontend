"use client";
import { Button } from "@/components/ui/button";
import useJWT from "@/hooks/useJWT";
import { toast } from "sonner";
import { Trash } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useInterval } from "usehooks-ts";
import { Badge } from "@/components/ui/badge";

export default function DeleteDialog({
  courseId,
  contentId,
}: {
  courseId: number;
  contentId: number;
}) {
  const API_HOST = process.env.NEXT_PUBLIC_API_HOST;
  const { jwt } = useJWT();

  const [open, setOpen] = useState(false);
  const [timer, setTimer] = useState(0);
  useInterval(
    () => {
      setTimer((x) => x - 1);
    },
    timer > 0 ? 1000 : null,
  );
  const deleteContent = async () => {
    setOpen(false);
    return toast.error("刪除失敗", {
      description: `後端尚未實作刪除功能`,
    });
    const result = await fetch(`${API_HOST}course/${courseId}/${contentId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
    });
    if (result.ok) {
      toast.success("已成功刪除影片");
    } else {
      toast.error("影片刪除失敗");
    }
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        setTimer(5);
        setOpen(open);
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="inline-flex w-full items-center gap-2"
        >
          <Trash size={20} />
          刪除
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>確定要刪除這個影片嗎？</DialogTitle>
          <DialogDescription>
            <p className="mt-2 text-sm">
              系統將會刪除影片檔案與相關中繼資料，並且無法復原。
            </p>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            className="inline-flex w-20 items-center gap-2"
            onClick={() => setOpen(false)}
          >
            取消
          </Button>
          <div className="flex items-center gap-2">
            <Button
              className="inline-flex w-20 items-center gap-2"
              onClick={deleteContent}
              variant="destructive"
              disabled={timer > 0}
            >
              刪除
              {timer > 0 && (
                <Badge variant="destructive" className="bg-red-800 px-1.5">
                  {timer}
                </Badge>
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
