"use client";
import { User, Clock, Tv, Tag, Shapes } from "lucide-react";
import { notFound } from "next/navigation";
import { useParams } from "next/navigation";
import Clapperboard from "@/components/icon/Clapperboard";
import ChapterCard from "./ChapterCard";
import Link from "next/link";
import CourseViewTracker from "./CourseViewTracker";
import Error from "@/components/Error";
import Loader from "@/components/Loader";
import { useCourseContent, useCourseInfo, useGroupInfo } from "@/hooks/useAPI";

export default function CoursePage() {
  const routerParams = useParams();
  const id = routerParams.id as string;

  const {
    data: data = [],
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
        return "課程不存在，可能已被刪除";
      }
      if (msg.includes("Course content not found")) {
        return "課程內容不存在，可能已被刪除";
      }
      if (msg.includes("Group not found")) {
        return "群組不存在，可能已被刪除";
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
          <Error title="403 禁止存取" message="您無權存取此課程。" />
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

  const availableChapter = data.filter((x) => x.status === "available");

  return (
    <div className="container">
      <div className="mx-auto max-w-3xl">
        <div className="relative">
          <img
            src={courseInfo.banner_uri ?? "/images/course-placeholder.png"}
            alt="課程"
            className="absolute top-0 left-0 aspect-video w-full rounded-xl object-cover opacity-40 blur-sm"
          />
          <img
            src={courseInfo.banner_uri ?? "/images/course-placeholder.png"}
            alt="課程"
            className="relative aspect-video w-full rounded-xl object-cover"
          />
        </div>
        <h1 className="mt-6 mb-2 text-2xl font-semibold md:text-3xl">
          {courseInfo.name}
        </h1>
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <Link
            className="flex items-center gap-2 underline underline-offset-2"
            href={`/channel/${courseInfo.group_id}`}
          >
            <Tv size={20} />
            <div>{groupInfo!.name}</div>
          </Link>
          {courseInfo.tutors?.length ? (
            <div className="flex items-center gap-2">
              <User size={20} />
              <div>{courseInfo.tutors.map((x: any) => x.name)?.join("、")}</div>
            </div>
          ) : null}
          <div className="flex items-center gap-2">
            <Clock size={20} />
            <div>
              {(() => {
                const totalSeconds = data.reduce(
                  (prev, next) => (next?.max_duration_seconds ?? 0) + prev,
                  0,
                );
                const hours = Math.floor(totalSeconds / 3600);
                const minutes = Math.floor((totalSeconds % 3600) / 60);
                const seconds = totalSeconds % 60;
                return `${hours > 0 ? `${hours}時 ` : ""}${minutes}分 ${seconds}秒`;
              })()}
            </div>
          </div>
          {courseInfo.tags.length ? (
            <div className="flex items-center gap-2">
              <Tag size={20} />
              <div>{courseInfo.tags.map((x: any) => x.name)?.join("、")}</div>
            </div>
          ) : null}
          {courseInfo.category ? (
            <Link
              className="flex items-center gap-2 underline underline-offset-2"
              href={`/courses?category=${courseInfo.category.id}`}
            >
              <Shapes size={20} />
              <div>{courseInfo.category.name}</div>
            </Link>
          ) : null}
        </div>
        <p className="mt-2 leading-relaxed text-gray-700 dark:text-gray-300">
          {courseInfo.description}
        </p>
        {availableChapter.length === 0 && (
          <div className="my-8 flex flex-col items-center justify-center gap-2 text-center text-slate-600 dark:text-slate-400">
            <Clapperboard size={48} strokeWidth={1.5} />
            課程內尚未有影片
          </div>
        )}
        {availableChapter.length > 0 && (
          <div className="mt-6 space-y-4">
            {availableChapter.map((x) => (
              <ChapterCard
                key={x.id}
                imgSrc={x?.thumbnail_uri ?? "/images/course-placeholder.png"}
                href={`/course/${id}/${x.id}`}
                title={x.title}
                description={x?.summary ?? ""}
                duration={x?.max_duration_seconds ?? 0}
                date={x?.last_updated_at ?? x?.created_at ?? ""}
              />
            ))}
          </div>
        )}
      </div>
      <CourseViewTracker courseId={id} />
    </div>
  );
}
