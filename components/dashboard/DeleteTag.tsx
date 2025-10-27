"use client";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useDeleteTag } from "@/hooks/useAPI";
import { useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";

export default function DeleteTag({ id, name }: { id: number; name: string }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const { mutateAsync: deleteTag, isPending } = useDeleteTag();

  const handleDelete = async () => {
    try {
      await deleteTag(id);
      toast.success("標籤已刪除");
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ["tags"] });
    } catch (error) {
      toast.error("刪除標籤失敗");
    }
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen(true)}
        className="size-8 text-red-500 hover:text-red-600"
      >
        <Trash2 size={16} />
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確定要刪除「{name}」標籤嗎？</AlertDialogTitle>
            <AlertDialogDescription>此動作無法復原。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isPending}
            >
              {isPending ? "刪除中..." : "刪除"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
