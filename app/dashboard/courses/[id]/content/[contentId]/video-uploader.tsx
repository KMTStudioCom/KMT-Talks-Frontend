"use client";
import { useCourseContentInfo } from "@/hooks/useAPI";
import { Button } from "@/components/ui/button";
import useJWT from "@/hooks/useJWT";
import { toast } from "sonner";
import { Upload, Loader, Check, Replace } from "lucide-react";
import { useState } from "react";
import Uppy from "@uppy/core";
import Tus, { type TusBody } from "@uppy/tus";
import { useQueryClient } from "@tanstack/react-query";
export default function VideoUploader({
  courseId,
  contentId,
  status,
}: {
  courseId: number;
  contentId: number;
  status: string;
}) {
  const API_HOST = process.env.NEXT_PUBLIC_API_HOST;
  const queryClient = useQueryClient();
  const { jwt } = useJWT();
  const { refetch } = useCourseContentInfo(courseId, contentId);

  const [progress, setProgress] = useState(0);
  const [uppy] = useState(() => new Uppy<TusBody>());

  const selectFile = async () => {
    const [fileHandle] = await window.showOpenFilePicker({
      types: [
        {
          description: "Subtitles",
          accept: {
            "video/*": [
              ".mp4",
              ".mkv",
              ".mov",
              ".qt",
              ".avi",
              ".flv",
              ".m2p",
              ".mxf",
              ".3gp",
              ".webm",
              ".mpeg",
              ".mpg",
              ".ts",
            ],
          },
        },
      ],
      excludeAcceptAllOption: true,
      multiple: false,
    });
    const fileData = await fileHandle.getFile();
    setProgress(0.1);
    // check video length
    const video = document.createElement("video");

    video.src = URL.createObjectURL(fileData);

    let duration: number = await new Promise((resolve, reject) => {
      video.onloadedmetadata = () => {
        resolve(video.duration);
      };
      video.onerror = function (error) {
        reject("請選擇正確的影片格式，如 mp4 或者 mov");
        toast("請選擇正確的影片格式，如 mp4 或者 mov");
      };
    });

    const uploadInitRes = (await fetch(
      // check status status === "available"
      status === "available"
        ? `${API_HOST}course/${courseId}/content/${contentId}/video/replace`
        : `${API_HOST}course/${courseId}/${contentId}/video/get_signed_upload_link`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwt}`,
        },
      },
    ).then((x) => x.json())) as { upload_token?: string; detail?: string };

    const { upload_token, detail } = uploadInitRes;

    if (detail) {
      toast("檔案上傳失敗", {
        description: detail,
      });
      setProgress(0);
      return;
    }
    uppy.use(Tus, {
      endpoint: `${API_HOST}course/${courseId}/${contentId}/video/upload?jwt_payload=${upload_token}&max_duration_seconds=${Math.ceil(duration)}`,
      chunkSize: 150 * 1024 * 1024,
    });
    uppy.addFile({
      name: fileData.name,
      type: fileData.type,
      data: fileData,
    });
    uppy.on("progress", (progress) => {
      // progress: integer (total progress percentage)
      if (progress > 0.1) {
        setProgress(progress);
      }
    });
    uppy.upload().then(async (result: any) => {
      console.info("Successful uploads:", result.successful);
      result.failed.forEach((file: any) => {
        toast("檔案上傳失敗", {
          description: file.error,
        });
        setProgress(0);
      });
      if (!result.failed.length) {
        queryClient.removeQueries({ queryKey: ["course-info", courseId] });

        await fetch(`${API_HOST}course/${courseId}/${contentId}/video/status`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${jwt}`,
          },
        });
        refetch();
      }
    });
  };

  return status !== "processing" ? (
    <Button
      variant="outline"
      className="relative inline-flex w-full items-center gap-2 overflow-hidden"
      onClick={selectFile}
      disabled={progress > 0}
    >
      {progress === 0 && (
        <>
          {status === "available" ? (
            <Replace size={20} />
          ) : (
            <Upload size={20} />
          )}
          {status === "available" ? "取代" : "上傳"}
          影片
        </>
      )}
      {progress > 0 && progress < 100 && (
        <>
          <Loader size={20} className="animate-spin" />
          上傳中 {progress.toFixed(0)}%
          <div
            className="absolute top-0 left-0 h-full w-full bg-black/10 transition-all"
            style={{
              width: `${progress}%`,
            }}
          />
        </>
      )}
      {progress === 100 && (
        <>
          <Check size={20} />
          上傳成功
        </>
      )}
    </Button>
  ) : (
    <> </>
  );
}
