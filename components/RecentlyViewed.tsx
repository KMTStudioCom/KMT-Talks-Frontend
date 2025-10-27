"use client";
import { useActivityHistory } from "@/hooks/useAPI";
import { Skeleton } from "@/components/ui/skeleton";
import CourseCard from "@/components/CourseCard";
import FeatureSection from "@/components/FeatureSection";
import SkeletonCourseCard from "@/components/SkeletonCourseCard";
import useJWT from "@/hooks/useJWT";

export default function RecentlyViewed() {
  const { jwt } = useJWT();
  const { data: activityHistory, isPending: isActivityHistoryPending } =
    useActivityHistory({ enabled: !!jwt });

  // 如果用戶未登入，不顯示組件
  if (!jwt) {
    return null;
  }

  return activityHistory && !isActivityHistoryPending ? (
    <FeatureSection title="近期觀看">
      {activityHistory &&
        activityHistory?.length > 0 &&
        activityHistory.map((item) => (
          <CourseCard
            key={item.course_id}
            id={item.course_id}
            title={item.name}
            description={item.last_view_content_info.title}
            src={item.banner_uri}
            href={`/course/${item.course_id}/${item.last_view_content_info.content_id}`}
          />
        ))}
      {activityHistory.length === 0 && <div>尚無近期觀看的內容。</div>}
    </FeatureSection>
  ) : (
    <FeatureSection title="近期觀看">
      <SkeletonCourseCard />
      <SkeletonCourseCard />
      <SkeletonCourseCard />
      <SkeletonCourseCard />
    </FeatureSection>
  );
}
