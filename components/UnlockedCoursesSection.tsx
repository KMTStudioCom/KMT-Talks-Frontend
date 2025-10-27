"use client";
import { useUserUnlockedCourses } from "@/hooks/useAPI";
import Error from "@/components/Error";
import CourseCard from "@/components/CourseCard";
import FeatureSection from "@/components/FeatureSection";
import SkeletonCourseCard from "@/components/SkeletonCourseCard";
import useJWT from "@/hooks/useJWT";

export default function UnlockedCoursesSection() {
  const { jwt } = useJWT();
  const { data, isLoading, error } = useUserUnlockedCourses(1, 50, {
    enabled: !!jwt,
  });

  // 如果用戶未登入，不顯示組件
  if (!jwt) {
    return null;
  }

  if (isLoading) {
    return (
      <FeatureSection title="已解鎖課程">
        <SkeletonCourseCard />
        <SkeletonCourseCard />
        <SkeletonCourseCard />
        <SkeletonCourseCard />
      </FeatureSection>
    );
  }

  if (error) {
    return <Error message={error.message} />;
  }

  if (!data || data.courses.length === 0) {
    return <></>;
  }

  return (
    <FeatureSection title="已解鎖課程">
      {data.courses.map((course) => (
        <CourseCard
          key={course.id}
          id={course.id}
          title={course.name}
          description={course.description}
          src={course.banner_uri ?? undefined}
          href={`/course/${course.id}`}
        />
      ))}
    </FeatureSection>
  );
}
