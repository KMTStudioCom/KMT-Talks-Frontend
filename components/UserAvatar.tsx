"use client";
import { User } from "lucide-react";
import useJWT from "@/hooks/useJWT";
export default function UserAvatar() {
  const { jwtData } = useJWT();
  const avatar_uri = jwtData?.avatar_uri;
  return (
    <div className="bg-surface-1 flex aspect-square items-center justify-center rounded-full text-slate-500 dark:text-slate-200">
      {avatar_uri && (
        <img
          src={avatar_uri}
          alt="avatar"
          className="aspect-square h-full w-full rounded-full object-cover"
        />
      )}
      {!avatar_uri && <User size={24} />}
    </div>
  );
}
