import Loader from "@/components/Loader";

import { Skeleton } from "@/components/ui/skeleton";
export default async function Loading() {
  return (
    <div className="container mx-auto">
      <div className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-900">
        <Loader />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-8 md:grid-cols-3">
        <div className="md:col-span-2">
          <Skeleton className="mb-2 h-8 w-60" />
          <Skeleton className="h-7 w-40" />
        </div>
        <Skeleton className="h-50" />
      </div>
    </div>
  );
}
