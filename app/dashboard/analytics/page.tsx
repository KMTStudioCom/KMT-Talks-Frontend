import { TriangleAlert } from "lucide-react";
export default function Page() {
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <div className="text-xl font-semibold md:text-2xl">分析</div>
      </div>
      <div className="text-md flex h-full min-h-[80vh] w-full flex-col items-center justify-center gap-2 font-semibold">
        <TriangleAlert size={48} />
        功能建構中，敬請期待
      </div>
    </div>
  );
}
