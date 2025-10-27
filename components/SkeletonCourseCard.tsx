import { Skeleton } from "@/components/ui/skeleton";
export default function SkeletonCourseCard() {
  return (
    <Skeleton className="block max-w-full shrink-0 rounded-xl [.scroll-on-mobile>&]:w-[75vw]">
      <div className="aspect-video w-full" />
      <div className="h-[76px] w-full" />
    </Skeleton>
  );
}
