"use client";
import { useCallback } from "react";
import useJWT from "../../useJWT";

// 創建 authenticated fetch hook - 當有 JWT 時自動附上認證 header
export const useAuthenticatedFetch = () => {
  const { jwt } = useJWT();

  return useCallback(
    (url: string, options: RequestInit = {}) => {
      const headers = {
        ...options.headers,
        ...(jwt && { Authorization: `Bearer ${jwt}` }),
      };

      return fetch(url, {
        ...options,
        headers,
      });
    },
    [jwt],
  );
};
