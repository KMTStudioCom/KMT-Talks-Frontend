"use client";
import type { CourseContent, Course } from "@/hooks/useAPI";
import { Clock, Shapes, User, Calendar } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useParams } from "next/navigation";
import ChannelInfo from "@/components/ChannelInfo";
import VideoPlayer from "./VideoPlayer";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
import ChapterSelector from "./ChapterSelector";
import { useCourseContent, useCourseInfo, useGroupInfo } from "@/hooks/useAPI";
import Error from "@/components/Error";
import Loader from "@/components/Loader";
import { useState, useEffect } from "react";

type Props = {
  params: Promise<{ id: string; contentid: string }>;
};

function CourseInfo({
  contentData,
  courseInfo,
  descriptionHtml,
}: {
  contentData: CourseContent;
  courseInfo: Course;
  descriptionHtml: string;
}) {
  return (
    <div className="space-y-2">
      <h1 className="font-logo text-xl md:text-2xl dark:text-white">
        {contentData.title}
      </h1>
      <h2 className="text-lg opacity-75 md:text-xl dark:text-gray-300">
        {courseInfo.name}
      </h2>

      <div
        className="prose prose-sm md:prose-base dark:prose-invert max-w-none"
        dangerouslySetInnerHTML={{
          __html: descriptionHtml,
        }}
      />
      <div className="my-2 border-t border-gray-200 dark:border-gray-700" />
      <div className="text-lg font-semibold">課程資訊</div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ChannelInfo id={courseInfo.group_id.toString()} />
        {courseInfo.category ? (
          <Link
            className="flex items-center gap-2"
            href={`/courses?category=${courseInfo.category.id}`}
          >
            <Shapes size={36} />
            <div>
              <div className="text-sm opacity-75">分類</div>
              <div className="underline underline-offset-2">
                {courseInfo.category.name}
              </div>
            </div>
          </Link>
        ) : null}
        {courseInfo.tutors?.length ? (
          <div className="flex items-center gap-2">
            <User size={36} />
            <div>
              <div className="text-sm opacity-75">講師</div>
              <div>{courseInfo.tutors.map((x: any) => x.name)?.join("、")}</div>
            </div>
          </div>
        ) : null}
        <div className="flex items-center gap-2">
          <Clock size={36} />
          <div>
            <div className="text-sm opacity-75">影片時間</div>
            <div>
              {(() => {
                const totalSeconds = contentData.max_duration_seconds ?? 0;
                const hours = Math.floor(totalSeconds / 3600);
                const minutes = Math.floor((totalSeconds % 3600) / 60);
                const seconds = totalSeconds % 60;
                return `${hours > 0 ? `${hours}時 ` : ""}${minutes}分 ${seconds}秒`;
              })()}
            </div>
          </div>
        </div>
        {contentData?.last_updated_at && (
          <div className="flex items-center gap-2">
            <Calendar size={36} />
            <div>
              <div className="text-sm opacity-75">更新時間</div>
              <div>
                {new Date(contentData.last_updated_at).toLocaleString("zh-TW", {
                  timeZone: "Asia/Taipei",
                  hour12: false,
                  dateStyle: "short",
                  timeStyle: "short",
                })}
              </div>
            </div>
          </div>
        )}
        {!contentData?.last_updated_at && contentData?.created_at && (
          <div className="flex items-center gap-2">
            <Calendar size={36} />
            <div>
              <div className="text-sm opacity-75">上傳時間</div>
              <div>
                {new Date(contentData.created_at).toLocaleString("zh-TW", {
                  timeZone: "Asia/Taipei",
                  hour12: false,
                  dateStyle: "short",
                  timeStyle: "short",
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CoursePage() {
  const routerParams = useParams();
  const id = routerParams.id as string;
  const contentid = routerParams.contentid as string;
  const idNum = parseInt(id);
  const contentIdNum = parseInt(contentid);

  const {
    data: courseContents = [],
    isLoading: contentLoading,
    error: contentError,
  } = useCourseContent(id);
  const {
    data: courseInfo,
    isLoading: infoLoading,
    error: infoError,
  } = useCourseInfo(id);
  const groupId = courseInfo?.group_id?.toString();
  const {
    data: groupInfo = null,
    isLoading: groupLoading,
    error: groupError,
  } = useGroupInfo(groupId || "0");

  const [descriptionHtml, setDescriptionHtml] = useState("");

  useEffect(() => {
    async function parseDescription() {
      if (courseInfo && contentIdNum && courseContents.length > 0) {
        const contentData = courseContents.find((x) => x.id === contentIdNum);
        if (contentData?.description) {
          const parsed = await marked.parse(contentData.description);
          setDescriptionHtml(sanitizeHtml(parsed));
        }
      }
    }
    parseDescription();
  }, [courseInfo, contentIdNum, courseContents]);

  const loading = contentLoading || infoLoading || groupLoading;
  const error = contentError || infoError || groupError;

  if (loading) {
    return <Loader />;
  }

  if (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.log(errorMessage);

    const translateError = (msg: string): string => {
      if (msg.includes("Not Enough Permission")) {
        return "請聯繫管理員申請相應權限以存取此頁面";
      }
      if (msg.includes("Course not found")) {
        return "課程不存在";
      }
      if (msg.includes("Course content not found")) {
        return "課程內容不存在";
      }
      if (msg.includes("Group not found")) {
        return "群組不存在";
      }
      // 可以添加更多翻譯
      return msg;
    };

    const translatedMessage = translateError(errorMessage);

    if (
      errorMessage === "Course not found" ||
      errorMessage === "Course content not found" ||
      errorMessage === "Group not found" ||
      errorMessage.includes("404")
    ) {
      notFound();
    } else if (errorMessage.includes("403")) {
      return (
        <div className="container">
          <Error title="403 禁止存取" message="您無權存取此內容。" />
        </div>
      );
    } else {
      return (
        <div className="container">
          <Error title="載入失敗" message={translatedMessage} />
        </div>
      );
    }
  }

  if (!courseInfo || !groupInfo) {
    notFound();
  }

  const contentData = courseContents.find(
    (x: CourseContent) => x.id === contentIdNum,
  );

  if (!contentData) {
    notFound();
  }

  const availableChapters = courseContents.filter(
    (x: CourseContent) => x.status === "available",
  );
  const hasMultipleChapters = availableChapters.length > 1;

  return (
    <div className="container mx-auto">
      <VideoPlayer
        id={idNum}
        videoid={contentIdNum}
        contentData={contentData}
      />
      <div
        className={`mt-4 grid grid-cols-1 gap-8 ${hasMultipleChapters ? "md:grid-cols-3" : ""}`}
      >
        <div className={hasMultipleChapters ? "md:col-span-2" : ""}>
          <CourseInfo
            contentData={contentData}
            courseInfo={courseInfo}
            descriptionHtml={descriptionHtml}
          />
        </div>
        {hasMultipleChapters ? (
          <ChapterSelector
            courseContents={courseContents}
            videoid={contentIdNum}
            id={idNum}
          />
        ) : null}
      </div>
    </div>
  );
}
