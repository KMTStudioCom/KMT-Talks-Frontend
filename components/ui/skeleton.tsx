"use client";

import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "dark:bg-surface-1 animate-pulse rounded-md bg-zinc-200",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
