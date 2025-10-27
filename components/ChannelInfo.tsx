"use client";
import { useGroupInfo } from "@/hooks/useAPI";
import { Tv } from "lucide-react";
import Link from "next/link";
import LoadingDots from "./LoadingDots";
export default function ChannelInfo({ id }: { id: number | string }) {
  const { data } = useGroupInfo(id);
  return data ? (
    <Link className="flex items-center gap-2" href={`/channel/${id}`}>
      <div className="flex size-9 items-center justify-center rounded-full bg-white text-slate-500">
        {data.icon_uri ? (
          <img
            src={data.icon_uri}
            alt={data.name}
            className="size-9 rounded-full"
          />
        ) : (
          <Tv className="size-5" />
        )}
      </div>
      <div>
        <div className="text-sm opacity-75">頻道</div>
        <div className="underline underline-offset-2">{data.name}</div>
      </div>
    </Link>
  ) : (
    <Link className="flex items-center gap-2" href={`/channel/${id}`}>
      <div className="flex size-9 items-center justify-center rounded-full bg-white text-slate-500">
        <Tv className="size-5" />
      </div>
      <div>
        <div className="text-sm opacity-75">頻道</div>
        <div className="font-medium">
          <LoadingDots />
        </div>
      </div>
    </Link>
  );
}
