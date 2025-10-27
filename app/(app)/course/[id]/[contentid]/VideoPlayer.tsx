"use client";
import type { CourseContent } from "@/hooks/useAPI";
import { useCourseContentInfo } from "@/hooks/useAPI";
import { motion, AnimatePresence } from "motion/react";
import { RefreshCw, CloudAlert } from "lucide-react";
import useJWT from "@/hooks/useJWT";
import Player from "@/components/Player";
import Loader from "@/components/Loader";
import Login from "@/components/Login";
import UnlockCourse from "@/components/UnlockCourse";
export default function VideoPlayer({
  id,
  videoid,
  contentData,
}: {
  id: number;
  videoid: number;
  contentData: CourseContent;
}) {
  const { jwtData } = useJWT();
  const { data, isFetching } = useCourseContentInfo(id, videoid, {
    enabled: !!jwtData,
  });

  const apiHost = process.env.NEXT_PUBLIC_API_HOST || "";
  if (!jwtData)
    return (
      <div className="relative flex w-full items-center justify-center overflow-hidden rounded-xl bg-gray-100 p-6 md:aspect-video dark:bg-gray-900">
        <img
          src={`${apiHost}course/${id}/content/${videoid}/preview/gif`}
          alt="影片預覽 GIF"
          className="absolute size-full object-cover opacity-20 blur-sm"
        />
        <div className="relative">
          <Login />
        </div>
      </div>
    );

  const displayStatus = () => {
    if (data && "detail" in data && data.detail === "Course Not Unlocked.") {
      return <UnlockCourse courseId={id} />;
    }
    if (data && data.status !== "available") {
      if (data.status === "processing") {
        return (
          <>
            <RefreshCw
              className="size-8 animate-spin md:size-16"
              strokeWidth={1.5}
            />
            <span>影片正在處理中，請等等再來觀賞！</span>
          </>
        );
      } else {
        return (
          <>
            <CloudAlert className="size-8 md:size-16" strokeWidth={1.5} />
            <span>影片尚未上傳</span>
          </>
        );
      }
    }
    return "讀取中⋯⋯";
  };
  return (
    <AnimatePresence mode="popLayout">
      {isFetching && (
        <motion.div
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-900"
          key="loader"
        >
          <Loader />
        </motion.div>
      )}
      {!isFetching &&
        data &&
        data.status === "available" &&
        data.signed_uri && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            key="video"
          >
            <Player
              url={data.signed_uri}
              courseId={id}
              contentId={videoid}
              poster={data.thumbnail_uri}
              contentData={contentData}
            />
          </motion.div>
        )}
      {!isFetching && data && !(data?.status === "available") && (
        <motion.div
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-900 dark:text-white"
          key="loader"
        >
          <div className="flex flex-col items-center justify-center gap-2 text-lg leading-6 font-medium sm:rounded-2xl md:text-2xl">
            {displayStatus()}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
