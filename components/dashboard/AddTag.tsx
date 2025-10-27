import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateTag } from "@/hooks/useAPI";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Plus } from "lucide-react";

interface FormData {
  name: string;
  description: string;
}

export default function AddTag({ refetch }: { refetch?: () => void }) {
  const [open, setOpen] = useState(false);
  const { mutateAsync: createTag, isPending } = useCreateTag();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    try {
      await createTag(data);
      toast.success("標籤已建立");
      setOpen(false);
      reset();
      refetch?.();
    } catch (error) {
      toast.error("建立標籤失敗");
    }
  };

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        {" "}
        <Plus className="mr-2 h-4 w-4" />
        <span className="hidden sm:inline">新增</span>標籤
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>新增標籤</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <label>名稱</label>
              <Input {...register("name", { required: true })} />
              {errors.name && <span className="text-red-500">此欄位必填</span>}
            </div>
            <div className="space-y-2">
              <label>描述</label>
              <Textarea {...register("description", { required: true })} />
              {errors.description && (
                <span className="text-red-500">此欄位必填</span>
              )}
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                取消
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "建立中..." : "建立"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
