import type { Metadata, ResolvingMetadata } from "next";
import { Tv } from "lucide-react";
import { notFound } from "next/navigation";
import ChannelCourses from "@/components/ChannelCourses";
import { getGroup } from "./getGroup";

type Props = {
  params: Promise<{ id: string }>;
};

export const revalidate = 1_800;

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const id = (await params).id;

  try {
    const data = await getGroup(id);

    return {
      title: data.name,
      description: data.description,
      openGraph: {
        siteName: "KMT Talks",
        images: [data.banner_uri],
      },
    };
  } catch (error) {
    if (error instanceof Error && error.message === "Group not found") {
      notFound();
    }
    throw error;
  }
}

export default async function CoursePage({ params }: Props) {
  const id = (await params).id;

  try {
    const data = await getGroup(id);

    return (
      <div className="-mt-8 min-h-screen">
        {/* Hero Section with Banner */}
        <div className="relative">
          {/* Banner Background */}
          <div className="relative overflow-hidden p-6 pb-16">
            {data.banner_uri ? (
              <div
                className="absolute inset-0 scale-125"
                style={{
                  backgroundImage: `url(${data.banner_uri})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  backgroundRepeat: "no-repeat",
                }}
              />
            ) : (
              <div className="h-36 w-full" />
            )}
            <div className="absolute inset-0 backdrop-blur-xl backdrop-brightness-75 backdrop-sepia-25" />
            <div className="bg-sprinkles absolute inset-0" />
            {data.banner_uri ? (
              <img
                src={data.banner_uri}
                alt="Group Banner"
                className="relative mx-auto aspect-video w-[max(500px,50vw)] rounded-3xl object-cover shadow-lg ring-4 ring-white/50 dark:ring-slate-700/50"
              />
            ) : null}
          </div>

          {/* Channel Info Card */}
          <div className="relative container -mt-10">
            <div className="relative mx-auto w-full">
              <div className="dark:from-surface-1 dark:via-surface-1 rounded-t-3xl bg-gradient-to-b from-white via-white to-transparent p-8 backdrop-blur-2xl md:p-12">
                <div className="flex flex-col items-center gap-8 md:flex-row md:items-start">
                  {/* Channel Icon */}
                  <div className="relative">
                    <div className="flex size-24 items-center justify-center rounded-2xl bg-white shadow-xl ring-4 ring-white/50 md:size-32 dark:bg-slate-800 dark:ring-slate-700/50">
                      {data.icon_uri ? (
                        <img
                          src={data.icon_uri}
                          alt="Group Icon"
                          className="size-24 rounded-2xl object-cover md:size-32"
                        />
                      ) : (
                        <Tv className="size-12 text-slate-600 md:size-16 dark:text-slate-400" />
                      )}
                    </div>
                  </div>

                  {/* Channel Details */}
                  <div className="flex-1 text-center md:text-left">
                    <h1 className="mb-3 bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-3xl font-bold text-transparent md:text-4xl lg:text-5xl dark:from-white dark:to-slate-200">
                      {data.name}
                    </h1>

                    <div className="mb-4 flex items-center justify-center gap-2 md:justify-start">
                      <div className="rounded-full bg-blue-100 px-4 py-2 text-sm font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                        {data.courses_count} 堂課程
                      </div>
                    </div>

                    {data.description && (
                      <p className="max-w-2xl text-lg leading-relaxed text-slate-600 md:text-xl dark:text-slate-300">
                        {data.description}
                      </p>
                    )}

                    {/* Tags */}
                    {data.tags && data.tags.length > 0 && (
                      <div className="mt-6 flex flex-wrap justify-center gap-2 md:justify-start">
                        {data.tags.map((tag) => (
                          <span
                            key={tag.id}
                            className="rounded-lg bg-slate-100 px-3 py-1 text-sm text-slate-600 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
                          >
                            {tag.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Courses Section */}
        <div className="container py-16">
          <div className="mb-8">
            <h2 className="mb-2 text-2xl font-bold text-slate-900 md:text-3xl dark:text-white">
              課程
            </h2>
            <div className="h-1 w-20 rounded-full bg-gradient-to-r from-blue-500 to-purple-500" />
          </div>

          <ChannelCourses id={id} />
        </div>
      </div>
    );
  } catch (error) {
    if (error instanceof Error && error.message === "Group not found") {
      notFound();
    }
    throw error;
  }
}
