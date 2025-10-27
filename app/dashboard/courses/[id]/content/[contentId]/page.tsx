"use client";
import { useCourseContentInfo } from "@/hooks/useAPI";
import Loader from "@/components/Loader";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useJWT from "@/hooks/useJWT";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Save, SquareArrowOutUpRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useState, use } from "react";
import Player from "@/components/Player";
import SubtitleUploader from "./subtitle-uploader";
import VideoUploader from "./video-uploader";
import DeleteDialog from "./delete-dialog";
import ThumbnailUploader from "./thumbnail-uploader";
import MarkdownEditor from "@/components/MarkdownEditor";

export default function Page(props: {
  params: Promise<{
    id: number;
    contentId: number;
  }>;
}) {
  const params = use(props.params);
  const API_HOST = process.env.NEXT_PUBLIC_API_HOST;
  const queryClient = useQueryClient();
  const { jwt } = useJWT();

  const { id, contentId } = params;
  const { data } = useCourseContentInfo(id, contentId);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [summary, setSummary] = useState("");

  useEffect(() => {
    if (data) {
      setTitle(data.title);
      data.description && setDescription(data.description);
      data.summary && setSummary(data.summary);
    }
  }, [data]);

  async function handleSubmit() {
    const response = await fetch(
      `${API_HOST}course/${id}/content/${contentId}/update`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwt}`,
        },
        body: JSON.stringify({
          title,
          summary,
          description,
        }),
      },
    );
    if (response.ok) {
      toast.success(`已成功修改「${title}」的內容`);
      queryClient.removeQueries({ queryKey: ["course-info", id] });
      queryClient.removeQueries({
        queryKey: ["course-content-info", id, contentId],
      });
    } else {
      toast.error(`發生錯誤，請稍後再試`);
    }
  }
  return (
    <div className="mx-auto max-w-xl">
      <div className="mt-2 flex items-center justify-between gap-1.5">
        <Button
          asChild
          variant="outline"
          className="mb-2 inline-flex items-center gap-2"
        >
          <Link href={`/dashboard/courses/${id}`}>
            <ArrowLeft size={20} />
            返回
          </Link>
        </Button>

        <Button
          asChild
          variant="outline"
          className="mb-2 inline-flex items-center gap-2"
        >
          <Link href={`/course/${id}/${contentId}`} target="_blank">
            <SquareArrowOutUpRight size={20} />
            在影片頁面檢視
          </Link>
        </Button>
      </div>
      {!data && <Loader />}
      <AnimatePresence>
        {data && (
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="rounded-2xl border-[0.5px] border-gray-500/10 bg-linear-to-b from-white to-white/50 p-4 shadow-md shadow-black/5 dark:border-gray-700/30 dark:from-white/5 dark:to-white/2.5">
              <AnimatePresence mode="popLayout">
                {!data && (
                  <motion.div
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg bg-black"
                    key="loader"
                  >
                    <Loader />
                  </motion.div>
                )}
                {data && data.status === "available" && data.signed_uri && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    key="video"
                  >
                    <Player
                      url={data.signed_uri}
                      courseId={id}
                      contentId={contentId}
                      report={false}
                      className="rounded-lg"
                    />
                  </motion.div>
                )}
                {data && data.status !== "available" && (
                  <motion.div
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg bg-black/50 text-white"
                    key="loader"
                  >
                    <img
                      className="h-full w-full object-cover"
                      src="/images/course-placeholder.png"
                      alt={data.status}
                    />
                    <div className="absolute top-0 left-0 flex h-full w-full items-center justify-center">
                      <div className="text-lg leading-6 font-medium tracking-wider text-white sm:text-xl md:text-2xl">
                        {data.status === "processing"
                          ? "影片正在處理中"
                          : "影片尚未上傳"}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="mt-2 flex flex-col items-center justify-between gap-1.5 md:flex-row">
                {data.status === "available" && (
                  <>
                    <SubtitleUploader courseId={id} contentId={contentId} />
                    <ThumbnailUploader courseId={id} contentId={contentId} />
                  </>
                )}
                <VideoUploader
                  courseId={id}
                  contentId={contentId}
                  status={data.status}
                />
              </div>
            </div>
            <form className="mt-4 mb-2" onSubmit={(e) => e.preventDefault()}>
              <div className="mb-4 grid w-full items-center gap-1.5">
                <Label htmlFor="video-name">名稱</Label>
                <Input
                  type="text"
                  id="video-name"
                  placeholder="請輸入影片名稱"
                  autoComplete="off"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="my-4 grid w-full items-center gap-1.5">
                <Label htmlFor="video-summary">簡述</Label>
                <Textarea
                  id="video-summary"
                  placeholder="請輸入影片簡述"
                  autoComplete="off"
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                />
                <p className="text-sm text-gray-500">
                  簡述會被用在課程頁面、列表與網頁預覽中，由於顯示空間有限，建議撰寫較短的文本內容。
                </p>
              </div>
              <div className="my-4 grid w-full items-center gap-1.5">
                <Label htmlFor="video-desc">描述</Label>
                <MarkdownEditor
                  placeholder="請輸入影片描述"
                  value={description}
                  onChange={(value) => setDescription(value)}
                />
                <p className="text-sm text-gray-500">
                  描述用於影片下方的詳細描述，您可以撰寫較長內容，像是課程的補充說明、教材網址等。
                </p>
              </div>
              <Button
                className="inline-flex w-full items-center gap-2"
                type="submit"
                onClick={handleSubmit}
              >
                <Save size={20} />
                儲存
              </Button>
            </form>
            <DeleteDialog courseId={id} contentId={contentId} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
