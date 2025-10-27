import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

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

/**
 * Redirects to the appropriate login URL based on the current hostname
 * Automatically records the current path for redirect after login
 */
export function handleRedirect() {
  // Always set the current path for redirect after login
  const currentPath = window.location.pathname;

  // Validate the current path before storing
  if (!isValidRedirectPath(currentPath)) {
    console.warn("Invalid redirect path detected:", currentPath);
    return;
  }

  // Store the current path in sessionStorage for post-login redirect
  if (typeof window !== "undefined") {
    const redirectData = {
      path: currentPath,
      timestamp: Date.now(),
      origin: window.location.origin,
    };
    sessionStorage.setItem("redirect", JSON.stringify(redirectData));
  }

  // Determine redirect URL based on hostname
  let redirect = "";
  switch (window.location.hostname) {
    case "localhost":
    case "127.0.0.1":
      redirect = "https://kmt.studio/auth/talks-dev";
      break;
    case "talks-dev.kmt.studio":
      redirect = "https://kmt.studio/auth/talks-dev-preview";
      break;
    default:
      redirect = "https://kmt.studio/auth/talks";
      break;
  }

  window.location.href = redirect;
}
export const TAILWIND_COLOR_PAIRS = [
  { name: "slate", backgroundHex: "#475569", textHex: "#f8fafc" },
  { name: "gray", backgroundHex: "#4b5563", textHex: "#f9fafb" },
  { name: "zinc", backgroundHex: "#52525b", textHex: "#fafafa" },
  { name: "neutral", backgroundHex: "#525252", textHex: "#fafafa" },
  { name: "stone", backgroundHex: "#57534e", textHex: "#fafaf9" },
  { name: "red", backgroundHex: "#dc2626", textHex: "#fef2f2" },
  { name: "orange", backgroundHex: "#ea580c", textHex: "#fff7ed" },
  { name: "amber", backgroundHex: "#d97706", textHex: "#fffbeb" },
  { name: "yellow", backgroundHex: "#ca8a04", textHex: "#fefce8" },
  { name: "lime", backgroundHex: "#65a30d", textHex: "#f7fee7" },
  { name: "green", backgroundHex: "#16a34a", textHex: "#f0fdf4" },
  { name: "emerald", backgroundHex: "#059669", textHex: "#ecfdf5" },
  { name: "teal", backgroundHex: "#0d9488", textHex: "#f0fdfa" },
  { name: "cyan", backgroundHex: "#0891b2", textHex: "#ecfeff" },
  { name: "sky", backgroundHex: "#0284c7", textHex: "#f0f9ff" },
  { name: "blue", backgroundHex: "#2563eb", textHex: "#eff6ff" },
  { name: "indigo", backgroundHex: "#4f46e5", textHex: "#eef2ff" },
  { name: "violet", backgroundHex: "#7c3aed", textHex: "#f5f3ff" },
  { name: "purple", backgroundHex: "#9333ea", textHex: "#faf5ff" },
  { name: "fuchsia", backgroundHex: "#c026d3", textHex: "#fdf4ff" },
  { name: "pink", backgroundHex: "#db2777", textHex: "#fdf2f8" },
  { name: "rose", backgroundHex: "#e11d48", textHex: "#fff1f2" },
];

// 簡單的字符串雜湊函數，基於 uid 產生固定的索引
export function getColorFromUid(uid: string): string {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    const char = uid.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // 轉換為 32 位整數
  }
  const index = Math.abs(hash) % TAILWIND_COLOR_PAIRS.length;
  return TAILWIND_COLOR_PAIRS[index].backgroundHex;
}
