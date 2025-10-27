import { twMerge } from "tailwind-merge";
export default function FeatureSection({
  title = "",
  children,
  scrollOnMobile = true,
  hideTitle = false,
}: {
  title?: string;
  children: React.ReactNode;
  scrollOnMobile?: boolean;
  hideTitle?: boolean;
}) {
  return (
    <div className="mb-6">
      {!hideTitle && (
        <div className="mb-4 flex items-center gap-6">
          <div className="font-logo text-2xl max-md:pl-4">{title}</div>
          <div className="h-px w-full flex-1 bg-linear-to-r from-slate-100 to-slate-200 max-md:mr-4 dark:opacity-10" />
        </div>
      )}
      <div
        className={twMerge(
          "-my-4 gap-4 py-4 max-md:px-4 md:grid md:grid-cols-[repeat(auto-fill,minmax(250px,1fr))]",
          scrollOnMobile
            ? "scroll-on-mobile max-md:flex max-md:snap-x max-md:scroll-px-4 max-md:overflow-y-auto"
            : "grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))]",
        )}
      >
        {children}
      </div>
    </div>
  );
}
