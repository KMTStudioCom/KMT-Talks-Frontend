export default function KeyValue({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <div className="my-2 flex flex-col">
      <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
        {label}
      </div>
      <div className="text-sm text-slate-600 dark:text-slate-400">
        {children}
      </div>
    </div>
  );
}
