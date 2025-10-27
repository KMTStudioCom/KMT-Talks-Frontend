import type { Metadata } from "next";
import type { LandingPageCourseSection } from "@/hooks/useAPI";

import CourseCard from "@/components/CourseCard";
import FeatureSection from "@/components/FeatureSection";
import RedirectHandler from "@/components/RedirectHandler";
import RecentlyViewed from "@/components/RecentlyViewed";
import UnlockedCoursesSection from "@/components/UnlockedCoursesSection";
import WelcomeSection from "@/components/welcome/WelcomeSection";

export const revalidate = 1_800;

async function getSections() {
  const API_HOST = process.env.NEXT_PUBLIC_API_HOST;
  const response = await fetch(`${API_HOST}management/landing_page`);
  return (await response.json()) as LandingPageCourseSection[];
}

export const metadata: Metadata = {
  openGraph: {
    type: "website",
    locale: "zh-TW",
    url: "https://talks.kmt.studio",
    siteName: "KMT Talks",
  },
};
export default async function Home() {
  const data = await getSections();
  return (
    <div>
      <div className="scroll-mt-[64px] md:container" id="course-list">
        <WelcomeSection />
        <RecentlyViewed />
        {data?.length > 0 &&
          data.map((section, index) => (
            <FeatureSection title={section.title} key={index}>
              {section.courses.map((course) => (
                <CourseCard
                  key={course.id}
                  id={course.id}
                  title={course.name}
                  description={course.description}
                  src={course.banner_uri!}
                  href={`/course/${course.id}`}
                />
              ))}
            </FeatureSection>
          ))}
        <UnlockedCoursesSection />
      </div>
      <RedirectHandler />
    </div>
  );
}
