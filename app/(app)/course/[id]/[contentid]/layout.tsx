import type { CourseContent, Course, Group } from "@/hooks/useAPI";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getCourseInfo,
  getCourseContent,
  getGroupInfo,
} from "../getCourseData";

type Props = {
  params: Promise<{ id: string; contentid: string }>;
  children: React.ReactNode;
};

export const revalidate = 1_800;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, contentid } = await params;
  const contentIdNum = parseInt(contentid);

  try {
    const courseContents: CourseContent[] = await getCourseContent(id);
    const currentContent = courseContents.filter(
      (x: CourseContent) => x.id === contentIdNum,
    )[0];

    if (!currentContent) {
      notFound();
    }

    return {
      title: currentContent.title,
      description: currentContent.summary,
      openGraph: {
        siteName: "KMT Talks",
        images: [currentContent.banner_uri ?? ""],
      },
    };
  } catch (error: unknown) {
    return {};
  }
}

export default async function Layout({ children, params }: Props) {
  const { id, contentid } = await params;
  const contentIdNum = parseInt(contentid);

  try {
    const courseInfo = await getCourseInfo(id);
    const courseContents: CourseContent[] = await getCourseContent(id);
    const currentContent = courseContents.filter(
      (x: CourseContent) => x.id === contentIdNum,
    )[0];
    const groupInfo: Group | null = courseInfo
      ? await getGroupInfo(courseInfo.group_id.toString())
      : null;

    if (!courseInfo || !groupInfo || !currentContent) {
      notFound();
    }

    const availableChapters = courseContents.filter(
      (x: CourseContent) => x.status === "available",
    );
    const totalDuration = availableChapters.reduce(
      (prev, next) => (next?.max_duration_seconds ?? 0) + prev,
      0,
    );

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org/",
              "@type": "VideoObject",
              "@id": `https://talks.kmt.studio/course/${id}/${contentid}`,
              name: currentContent.title,
              description: currentContent.description || currentContent.summary,
              thumbnailUrl: currentContent.thumbnail_uri,
              uploadDate: currentContent.created_at,
              duration: `PT${currentContent.max_duration_seconds}S`,
              contentUrl: `https://talks.kmt.studio/course/${id}/${contentid}/`,
              embedUrl: `https://talks.kmt.studio/course/${id}/${contentid}`,
              publisher: {
                "@type": "Organization",
                name: "KMT Talks",
                url: "https://talks.kmt.studio",
              },
              inLanguage: "zh-TW",
              isPartOf: {
                "@type": "Course",
                "@id": `https://talks.kmt.studio/course/${id}`,
                name: courseInfo.name,
                description: courseInfo.description,
                provider: {
                  "@type": "Organization",
                  name: groupInfo.name,
                  url: `https://talks.kmt.studio/channel/${courseInfo.group_id}`,
                },
                timeRequired: `PT${totalDuration}S`,
                syllabusSections: availableChapters.map((content) => ({
                  "@type": "Syllabus",
                  name: content.title,
                  description: content.description || content.summary,
                  timeRequired: `PT${content.max_duration_seconds}S`,
                })),
              },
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
