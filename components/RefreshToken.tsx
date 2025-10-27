"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import useJWT from "@/hooks/useJWT";
type AccessTokenResponse = { access_token: string };
type ErrorResponse = { detail: unknown };

function hasAccessToken(value: unknown): value is AccessTokenResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "access_token" in value &&
    typeof (value as any).access_token === "string"
  );
}

function hasDetail(value: unknown): value is ErrorResponse {
  return typeof value === "object" && value !== null && "detail" in value;
}
export default function RefreshToken() {
  const API_HOST = process.env.NEXT_PUBLIC_API_HOST;
  const { jwt } = useJWT();
  const router = useRouter();
  
  // refresh token
  useEffect(() => {
    if (!jwt) return;
    (async () => {
      try {
        const response = await fetch(`${API_HOST}auth/refresh`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${jwt}`,
          },
        });
        
        // 檢查響應狀態
        if (!response.ok) {
          // 如果是401（未授權）或403（禁止訪問），說明token無效或過期
          if (response.status === 401 || response.status === 403) {
            console.warn("JWT token expired or invalid, redirecting to logout");
            // 清除過期的token
            document.cookie = "access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
            // 跳轉到登出頁面
            router.push("/logout");
            return;
          }
          // 其他錯誤，記錄但不登出
          console.error(`refresh token failed with status: ${response.status}`);
          return;
        }
        
        const data: unknown = await response.json();
        if (!hasDetail(data) && hasAccessToken(data)) {
          // expire in 60 hours
          document.cookie = `access_token=${data.access_token}; expires=${new Date(
            Date.now() + 60 * 60 * 60 * 1000,
          ).toUTCString()}; path=/`;
        } else if (hasDetail(data)) {
          // 如果回應包含錯誤詳情，也可能是token無效
          console.warn("JWT refresh returned error, redirecting to logout");
          document.cookie = "access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
          router.push("/logout");
        }
      } catch (error) {
        console.error(`refresh token error`, error);
        // 如果是網絡錯誤，不自動登出，因為可能只是暫時的連接問題
      }
    })();
  }, [jwt, API_HOST, router]);
  return <></>;
}
