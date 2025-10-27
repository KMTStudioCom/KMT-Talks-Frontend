"use client";
import { motion, AnimatePresence } from "motion/react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import Uppy from "@uppy/core";
import Tus, { type TusBody } from "@uppy/tus";
import { Loader2, Loader, Check } from "lucide-react";
import { useState, use } from "react";
import useJWT from "@/hooks/useJWT";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

export default function Page(props: {
  params: Promise<{
    id: string;
  }>;
}) {
  const params = use(props.params);
  const queryClient = useQueryClient();
  const router = useRouter();
  const API_HOST = process.env.NEXT_PUBLIC_API_HOST;
  const { jwt } = useJWT();
  const { id } = params;
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  // step 0
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [summary, setSummary] = useState("");
  // step 1
  const [uploadToken, setUploadToken] = useState("");
  const [contentId, setContentId] = useState(-1);
  const [errorMessage, setErrorMessage] = useState<null | string>(null);
  const [progress, setProgress] = useState(0);
  const [uppy] = useState(() => new Uppy<TusBody>());
  async function createContent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const response = await fetch(`${API_HOST}course/${id}/content`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${jwt}`,
      },
      body: JSON.stringify({
        title: name,
        type: "video",
        description,
        summary,
      }),
    });
    setLoading(false);
    if (response.ok) {
      const data: {
        id: number;
        created_at: string;
        title: string;
        course_id: number;
        order: number;
        data: any;
        type: string;
        status: string;
        description: string;
        err_code: string | null;
        length_sec: number | null;
        signed_upload_link: string;
        upload_token: string;
      } = await response.json();
      setUploadToken(data.upload_token);
      setContentId(data.id);
      setStep(1);
    } else {
      alert("錯誤");
    }
  }
  async function handleVideoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    setErrorMessage(null);
    const file = e.target.files?.[0];
    if (!file) return;
    // check video length
    const video = document.createElement("video");

    video.src = URL.createObjectURL(file);

    let duration: number = await new Promise((resolve, reject) => {
      video.onloadedmetadata = () => {
        resolve(video.duration);
      };
      video.onerror = function (error) {
        setErrorMessage("請選擇正確的影片格式，如 mp4 或者 mov");
        reject("請選擇正確的影片格式，如 mp4 或者 mov");
      };
    });

    try {
      setStep(2);
      uppy.use(Tus, {
        endpoint: `${API_HOST}course/${id}/${contentId}/video/upload?jwt_payload=${uploadToken}&max_duration_seconds=${Math.ceil(duration)}`,
        chunkSize: 150 * 1024 * 1024,
      });
      uppy.addFile({
        name: name,
        type: file.type,
        data: file,
      });
      uppy.on("progress", (progress) => {
        // progress: integer (total progress percentage)
        setProgress(progress);
      });
      uppy.upload().then(async (result: any) => {
        console.info("Successful uploads:", result.successful);
        result.failed.forEach((file: any) => {
          setErrorMessage(file.error);
        });
        if (!result.failed.length) {
          setStep(3);
          queryClient.removeQueries({ queryKey: ["course-content", id] });
          await fetch(`${API_HOST}course/${id}/${contentId}/video/status`, {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${jwt}`,
            },
          });
        }
      });
    } catch (error) {
      setErrorMessage("無法上傳影片");
      console.error("Error uploading video:", error);
    }
  }
  return (
    <div className="mx-auto max-w-xl">
      <motion.h1
        className="my-4 text-2xl font-semibold md:text-3xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.25 }}
      >
        加入影片
      </motion.h1>
      <AnimatePresence mode="wait">
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            transition={{ duration: 0.25 }}
            className="mx-auto max-w-xl overflow-hidden"
          >
            <div className="my-4 w-full rounded-lg border border-red-400 bg-red-50 p-6">
              <div className="mb-1 flex items-center text-xl font-semibold text-red-700">
                發生了錯誤！
              </div>
              <div className="mb-1 font-medium text-red-600">
                {errorMessage}
              </div>
              <div className="text-sm italic text-red-500">
                請重新整理後重試，若錯誤持續發生，請稍後再試。
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
            onSubmit={createContent}
            key="step-0"
          >
            <div className="mb-4 grid w-full items-center gap-1.5">
              <Label htmlFor="video-name">名稱</Label>
              <Input
                type="text"
                id="video-name"
                placeholder="請輸入影片名稱"
                autoComplete="off"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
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
            <div className="mb-4 grid w-full items-center gap-1.5">
              <Label htmlFor="video-desc">描述</Label>
              <Textarea
                id="video-desc"
                placeholder="請輸入影片描述"
                autoComplete="off"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <p className="text-sm text-gray-500">
                描述用於影片下方的詳細描述，您可以撰寫較長內容，像是課程的補充說明、教材網址等。
              </p>
            </div>
            <Button className="w-full" type="submit" disabled={loading}>
              {loading ? (
                <Loader className="animate-spin text-gray-500" size={20} />
              ) : (
                `繼續`
              )}
            </Button>
          </motion.form>
        )}
        {step === 1 && (
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
            key="step-1"
            className="grid w-full items-center gap-1.5"
          >
            <Label htmlFor="vidfile">上傳影片</Label>
            <Input
              type="file"
              id="vidfile"
              required
              onChange={handleVideoUpload}
              accept="video/mp4,video/x-matroska,video/quicktime,video/x-msvideo,video/x-flv,video/MP2T,video/MP2P,video/mxf,video/3gpp,video/webm,video/mpeg,video/mp2t"
              className="h-12"
            />
            <p className="text-sm text-slate-500 dark:text-slate-400">
              請透過上方欄位上傳影片，選擇影片後將會自動開始上傳
            </p>
          </motion.form>
        )}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
            key="step-2"
            className="flex w-full flex-col items-center justify-center text-center"
          >
            <Loader2 className="animate-spin text-gray-500" size={32} />
            <h2 className="mt-3 text-xl font-semibold">
              {progress < 100 ? "上傳中" : "正在完成上傳"}
            </h2>
            <p className="mt-2 text-slate-500 dark:text-slate-400">
              {Math.round(progress)}%
            </p>
          </motion.div>
        )}
        {step === 3 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
            key="step-3"
            className="flex w-full flex-col items-center justify-center text-center"
          >
            <Check size={32} />
            <h2 className="mt-3 text-xl font-semibold">上傳完成！</h2>
            <p className="mt-2 text-slate-500 dark:text-slate-400">
              您的影片已成功上傳。
            </p>
            <Button
              className="mt-4"
              onClick={() => router.push(`/dashboard/courses/${id}`)}
            >
              返回課程頁面
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
