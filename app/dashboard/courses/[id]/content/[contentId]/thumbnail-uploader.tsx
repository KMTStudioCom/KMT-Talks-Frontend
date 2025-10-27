"use client";
import { useCourseInfo, useCourseContentInfo } from "@/hooks/useAPI";
import { Button } from "@/components/ui/button";
import useJWT from "@/hooks/useJWT";
import { toast } from "sonner";
import { FileImage } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function ThumbnailUploader({
  courseId,
  contentId,
}: {
  courseId: number;
  contentId: number;
}) {
  const API_HOST = process.env.NEXT_PUBLIC_API_HOST;
  const queryClient = useQueryClient();
  const { jwt } = useJWT();
  const { refetch } = useCourseContentInfo(courseId, contentId);
  const { data: courseInfo } = useCourseInfo(courseId);
  const handleImageUpload = async () => {
    if (!courseInfo) return;
    const [fileHandle] = await window.showOpenFilePicker({
      types: [
        {
          description: "Images",
          accept: {
            "image/*": [
              ".jpg",
              ".jpeg",
              ".png",
              ".gif",
              ".bmp",
              ".webp",
              ".tiff",
              ".svg",
            ],
          },
        },
      ],
      excludeAcceptAllOption: true,
      multiple: false,
    });
    const fileData = await fileHandle.getFile();

    const formData = new FormData();
    formData.append("image", fileData);

    try {
      const toastId = toast.loading("上傳中⋯⋯", {
        duration: Infinity,
      });
      const response = await fetch(
        `${API_HOST}group/${courseInfo.group_id}/image`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${jwt}`,
          },
          body: formData,
        },
      );
      toast.dismiss(toastId);
      if (!response.ok) {
        return toast.error("檔案上傳失敗");
      }
      const data = (await response.json()) as { image_uri: string };
      const uri = data.image_uri;

      const updateCourseContentresponse = await fetch(
        `${API_HOST}course/${courseId}/content/${contentId}/update`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${jwt}`,
          },
          body: JSON.stringify({
            thumbnail_uri: uri,
          }),
        },
      );
      if (!updateCourseContentresponse.ok) {
        return toast.error("課程內容更新失敗");
      }
      toast.success("縮圖上傳成功！");
      refetch();
    } catch (error) {
      toast.error("發生未知的錯誤");
    }
  };

  return (
    <Button
      variant="outline"
      className="relative inline-flex w-full items-center gap-2 overflow-hidden"
      onClick={handleImageUpload}
      disabled={!courseInfo}
    >
      <FileImage size={20} />
      上傳縮圖
    </Button>
  );
}
