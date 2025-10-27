"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Validates if a path is safe for redirect
 * @param path - The path to validate
 * @returns boolean indicating if the path is safe
 */
function isValidRedirectPath(path: string): boolean {
  // Only allow internal paths (no external URLs)
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return false;
  }

  // Only allow relative paths starting with /
  if (!path.startsWith("/")) {
    return false;
  }

  // Block potentially dangerous paths
  const dangerousPatterns = [
    /^\/\/.*/, // Protocol-relative URLs
    /javascript:/i, // JavaScript protocol
    /data:/i, // Data URLs
    /vbscript:/i, // VBScript protocol
    /file:/i, // File protocol
  ];

  return !dangerousPatterns.some((pattern) => pattern.test(path));
}

export default function RedirectHandler() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    try {
      // Read redirect data from sessionStorage
      const redirectDataStr = sessionStorage.getItem("redirect");

      if (!redirectDataStr) {
        return;
      }

      const redirectData = JSON.parse(redirectDataStr);

      // Validate redirect data structure
      if (!redirectData || typeof redirectData !== "object") {
        sessionStorage.removeItem("redirect");
        return;
      }

      const { path, timestamp, origin } = redirectData;

      // Check if redirect data has expired (30 minutes)
      const now = Date.now();
      const expirationTime = 30 * 60 * 1000; // 30 minutes
      if (now - timestamp > expirationTime) {
        sessionStorage.removeItem("redirect");
        return;
      }

      // Validate origin (must match current origin)
      if (origin !== window.location.origin) {
        sessionStorage.removeItem("redirect");
        return;
      }

      // Validate path
      if (!path || !isValidRedirectPath(path)) {
        sessionStorage.removeItem("redirect");
        return;
      }

      // Perform redirect if path is different from current path
      if (pathname !== path) {
        router.push(path);
        sessionStorage.removeItem("redirect");
      }
    } catch (error) {
      // If there's any error parsing or validating, remove the redirect data
      console.error("Error processing redirect data:", error);
      sessionStorage.removeItem("redirect");
    }
  }, [pathname, router]);

  return <></>;
}
