"use client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTag, useUpdateTag } from "@/hooks/useAPI";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Pencil } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
interface FormData {
  name: string;
  description: string;
}

export default function EditTag({ id }: { id: number }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const { data: tag } = useTag(id);
  const { mutateAsync: updateTag, isPending } = useUpdateTag();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    try {
      await updateTag({ id, data });
      toast.success("標籤已更新");
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ["tags"] });
    } catch (error) {
      toast.error("更新標籤失敗");
    }
  };

  if (!tag)
    return (
      <Button variant="ghost" size="icon" disabled className="size-8">
        <Pencil size={16} />
      </Button>
    );

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen(true)}
        className="size-8"
      >
        <Pencil size={16} />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>編輯標籤</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <label>名稱</label>
              <Input
                defaultValue={tag.name}
                {...register("name", { required: true })}
              />
              {errors.name && <span className="text-red-500">此欄位必填</span>}
            </div>
            <div className="space-y-2">
              <label>描述</label>
              <Textarea
                defaultValue={tag.description}
                {...register("description", { required: true })}
              />
              {errors.description && (
                <span className="text-red-500">此欄位必填</span>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                取消
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "儲存中..." : "儲存"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
