import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateTutor } from "@/hooks/useAPI";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import useJWT from "@/hooks/useJWT";
import { Plus } from "lucide-react";
import type { Tutor } from "@/hooks/useAPI";
import { useQueryClient } from "@tanstack/react-query";

interface FormData {
  name: string;
  description: string;
  website: string;
  avatar_uri: string;
  title: string;
}

export default function AddTutor() {
  const [open, setOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { mutateAsync: createTutor, isPending } = useCreateTutor();
  const queryClient = useQueryClient();

  const { jwt } = useJWT();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    defaultValues: {
      avatar_uri: "",
    },
  });

  const onSubmit = async (data: FormData) => {
    try {
      const tutor = (await createTutor(data)) as Tutor;

      if (selectedFile && tutor.id) {
        const formData = new FormData();
        formData.append("image", selectedFile);

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_HOST}tutors/${tutor.id}/avatar`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${jwt}`,
            },
            body: formData,
          },
        );

        if (!response.ok) {
          throw new Error("Failed to upload avatar");
        }
      }

      await queryClient.invalidateQueries({ queryKey: ["tutors"] });
      toast.success("講師已建立");
      setOpen(false);
      reset();
      setSelectedFile(null);
    } catch (error) {
      toast.error("建立講師失敗");
    }
  };

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="mr-2 h-4 w-4" />
        <span className="hidden sm:inline">新增</span>講師
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>新增講師</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <label>姓名</label>
              <Input {...register("name", { required: true })} />
              {errors.name && <span className="text-red-500">此欄位必填</span>}
            </div>
            <div className="space-y-2">
              <label>職稱</label>
              <Input {...register("title", { required: true })} />
              {errors.title && <span className="text-red-500">此欄位必填</span>}
            </div>
            <div className="space-y-2">
              <label>描述</label>
              <Textarea {...register("description", { required: true })} />
              {errors.description && (
                <span className="text-red-500">此欄位必填</span>
              )}
            </div>
            <div className="space-y-2">
              <label>網站</label>
              <Input {...register("website")} />
              {errors.website && (
                <span className="text-red-500">此欄位必填</span>
              )}
            </div>
            <div className="space-y-2">
              <label>大頭照</label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setSelectedFile(file);
                  }
                }}
              />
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
