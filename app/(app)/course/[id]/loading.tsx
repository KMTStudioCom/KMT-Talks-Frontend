import Loader from "@/components/Loader";

import { Skeleton } from "@/components/ui/skeleton";
export default async function Loading() {
  return (
    <div className="container mx-auto">
      <div className="mx-auto max-w-3xl">
        <div className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-900">
          <Loader />
        </div>

        <Skeleton className="mt-6 mb-2 h-9 w-[75%]" />
        <Skeleton className="mb-4 h-6 w-[50%]" />
        <Skeleton className="mt-2 h-6 w-full" />
      </div>
    </div>
  );
}
