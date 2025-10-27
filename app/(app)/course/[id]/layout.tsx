import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCourseInfo, getCourseContent, getGroupInfo } from "./getCourseData";
import type { CourseContent, Group } from "@/hooks/useAPI";

type Props = {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
};

export const revalidate = 1_800;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = (await params).id;

  try {
    const courseInfo = await getCourseInfo(id);

    return {
      title: courseInfo.name,
      description: courseInfo.description,
      openGraph: {
        siteName: "KMT Talks",
        images: [courseInfo.banner_uri ?? ""],
      },
    };
  } catch (error: unknown) {
    return {};
  }
}

export default async function Layout({ children, params }: Props) {
  const id = (await params).id;

  try {
    const courseInfo = await getCourseInfo(id);
    const data: CourseContent[] = await getCourseContent(id);
    const groupInfo: Group | null = courseInfo
      ? await getGroupInfo(courseInfo.group_id.toString())
      : null;

    if (!courseInfo || !groupInfo) {
      notFound();
    }

    const availableChapter = data.filter((x) => x.status === "available");

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org/",
              "@type": "Course",
              "@id": `https://talks.kmt.studio/course/${id}`,
              name: courseInfo.name,
              description: courseInfo.description,
              provider: {
                "@type": "Organization",
                name: groupInfo.name,
                url: `https://talks.kmt.studio/channel/${courseInfo.group_id}`,
              },
              publisher: {
                "@type": "Organization",
                name: "KMT Talks",
                url: "https://talks.kmt.studio",
              },
              image: [courseInfo.banner_uri],
              inLanguage: "zh-TW",
              dateModified: courseInfo.last_updated_at || courseInfo.created_at,
              datePublished: courseInfo.created_at,
              timeRequired: `PT${data.reduce(
                (prev, next) => (next?.max_duration_seconds ?? 0) + prev,
                0,
              )}S`,
              syllabusSections: availableChapter.map((content) => ({
                "@type": "Syllabus",
                name: content.title,
                description: content.description || content.summary,
                timeRequired: `PT${content.max_duration_seconds}S`,
              })),
              hasCourseInstance: [
                {
                  "@type": "CourseInstance",
                  courseMode: "Online",
                  courseWorkload: `PT${data.reduce(
                    (prev, next) => (next?.max_duration_seconds ?? 0) + prev,
                    0,
                  )}S`,
                },
              ],
            }),
          }}
        />
        {children}
      </>
    );
  } catch (error: unknown) {
    return children;
  }
}
