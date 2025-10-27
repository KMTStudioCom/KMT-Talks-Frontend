import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTutor, useUpdateTutor } from "@/hooks/useAPI";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Pencil } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import TutorAvatarInput from "@/components/TutorAvatarInput";
interface FormData {
  name: string;
  description: string;
  website: string;
  title: string;
}

export default function EditTutor({ id }: { id: number }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const { data: tutor } = useTutor(id);
  const { mutateAsync: updateTutor, isPending } = useUpdateTutor();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    try {
      await updateTutor({ id, data });
      toast.success("講師資料已更新");
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ["tutors"] });
    } catch (error) {
      toast.error("更新講師資料失敗");
    }
  };

  if (!tutor)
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
            <DialogTitle>編輯講師資料</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <label>姓名</label>
              <Input
                defaultValue={tutor.name}
                {...register("name", { required: true })}
              />
              {errors.name && <span className="text-red-500">此欄位必填</span>}
            </div>
            <div className="space-y-2">
              <label>職稱</label>
              <Input
                defaultValue={tutor.title}
                {...register("title", { required: true })}
              />
              {errors.title && <span className="text-red-500">此欄位必填</span>}
            </div>
            <div className="space-y-2">
              <label>描述</label>
              <Textarea
                defaultValue={tutor.description}
                {...register("description", { required: true })}
              />
              {errors.description && (
                <span className="text-red-500">此欄位必填</span>
              )}
            </div>
            <div className="space-y-2">
              <label>網站</label>
              <Input
                defaultValue={tutor.website}
                {...register("website", { required: false })}
              />
              {errors.website && (
                <span className="text-red-500">此欄位必填</span>
              )}
            </div>
            <div className="space-y-2">
              <label>大頭貼</label>
              <TutorAvatarInput
                tutorId={id}
                url={tutor.avatar_uri}
                setUrl={() => {}}
              />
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
