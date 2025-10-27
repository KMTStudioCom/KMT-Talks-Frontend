"use client";
import toWebVTT from "srt-webvtt";
import { Button } from "@/components/ui/button";
import useJWT from "@/hooks/useJWT";
import { toast } from "sonner";
import { Subtitles } from "lucide-react";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
const LANGUAGE_CODE = {
  zh: "中文",
  ja: "日語",
  en: "英語",
  hi: "印地語",
  es: "西班牙語",
  ar: "阿拉伯語",
  pt: "葡萄牙語",
  bn: "孟加拉語",
  ru: "俄語",
  de: "德語",
  jv: "爪哇語",
  ko: "韓語",
  vi: "越南語",
  fr: "法語",
  ur: "烏爾都語",
  it: "義大利語",
  tr: "土耳其語",
  fa: "波斯語",
  pl: "波蘭語",
  uk: "烏克蘭語",
  my: "緬甸語",
  th: "泰語",
};
export default function SubtitleUploader({
  courseId,
  contentId,
}: {
  courseId: number;
  contentId: number;
}) {
  const API_HOST = process.env.NEXT_PUBLIC_API_HOST;
  const { jwt } = useJWT();

  const [language, setLanguage] = useState("zh");
  const [open, setOpen] = useState(false);

  const selectFile = async () => {
    setOpen(false);
    const [fileHandle] = await window.showOpenFilePicker({
      types: [
        {
          description: "Subtitles",
          accept: {
            "text/*": [".vtt", ".srt"],
          },
        },
      ],
      excludeAcceptAllOption: true,
      multiple: false,
    });
    const fileData = await fileHandle.getFile();

    if (fileData.name.endsWith(".srt")) {
      // Convert SRT to WebVTT
      const textTrackUrl = await toWebVTT(fileData);
      // Create a File object from the WebVTT blob URL
      const response = await fetch(textTrackUrl);
      const blob = await response.blob();
      const vttFile = new File([blob], fileData.name.replace(".srt", ".vtt"), {
        type: "text/vtt",
      });
      await uploadSubtitle(vttFile);
    } else {
      await uploadSubtitle(fileData);
    }
  };

  const uploadSubtitle = async (file: File) => {
    toast("上傳中");
    const formData = new FormData();
    formData.append("caption_file", file);
    const result = await fetch(
      `${API_HOST}course/${courseId}/${contentId}/video/caption/${language}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
        body: formData,
      },
    );
    if (result.ok) {
      toast.success(`已成功上傳字幕`);
    } else {
      toast.error(`字幕上傳失敗`);
    }
  };
  return (
    <Dialog open={open} onOpenChange={(open) => setOpen(open)}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="inline-flex w-full items-center gap-2"
        >
          <Subtitles size={20} />
          上傳字幕
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>選擇字幕語言</DialogTitle>
          <DialogDescription>
            <div className="mt-2 grid w-full items-center gap-1.5">
              <Select
                value={language}
                onValueChange={(value) => setLanguage(value)}
                required
              >
                <SelectTrigger id="language">
                  <SelectValue placeholder="選擇語言" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(LANGUAGE_CODE).map(([code, name]) => (
                    <SelectItem key={code} value={code}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-gray-500">
                若重複上傳字幕，舊的字幕將會被覆蓋。
              </p>
              <p className="text-sm text-gray-500">
                字幕僅支援 .srt 和 .vtt 格式。
              </p>
            </div>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            className="inline-flex items-center gap-2 sm:w-20"
            onClick={() => setOpen(false)}
          >
            取消
          </Button>
          <Button
            className="inline-flex items-center gap-2"
            onClick={selectFile}
          >
            選擇檔案
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
