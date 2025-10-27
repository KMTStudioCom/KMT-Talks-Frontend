import { ImageResponse } from "next/og";
import type { ReactElement, ReactNode } from "react";
import { TAILWIND_COLOR_PAIRS } from "./utils";
function getSecureRandomIndex(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  // Prefer crypto for better distribution across environments (browser, workers)
  try {
    const globalCrypto: unknown = (globalThis as any)?.crypto;
    if (
      globalCrypto &&
      typeof (globalCrypto as Crypto).getRandomValues === "function"
    ) {
      const array = new Uint32Array(1);
      (globalCrypto as Crypto).getRandomValues(array);
      return array[0] % maxExclusive;
    }
  } catch {
    // ignore and fall back to Math.random
  }
  return Math.floor(Math.random() * maxExclusive);
}
function getRandomTailwindColorPair() {
  const index = getSecureRandomIndex(TAILWIND_COLOR_PAIRS.length);
  return TAILWIND_COLOR_PAIRS[index];
}
// Preload fonts once per worker instance
export const ogFonts = [
  // {
  //   name: "Noto Sans TC",
  //   weight: 300,
  //   style: "normal",
  //   data: await fetch(
  //     `https://cdn.jsdelivr.net/npm/@openfonts/noto-sans-tc_chinese-traditional@1.44.8/files/noto-sans-tc-chinese-traditional-300.woff`,
  //   ).then((res) => res.arrayBuffer()),
  // },
  {
    name: "Noto Sans TC",
    weight: 400,
    style: "normal",
    data: await fetch(
      `https://cdn.jsdelivr.net/npm/@openfonts/noto-sans-tc_chinese-traditional@1.44.8/files/noto-sans-tc-chinese-traditional-400.woff`,
    ).then((res) => res.arrayBuffer()),
  },
  {
    name: "Noto Sans TC",
    weight: 700,
    style: "bold",
    data: await fetch(
      `https://cdn.jsdelivr.net/npm/@openfonts/noto-sans-tc_chinese-traditional@1.44.8/files/noto-sans-tc-chinese-traditional-700.woff`,
    ).then((res) => res.arrayBuffer()),
  },
];

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  // Prefer Web/Edge btoa when available
  if (typeof btoa !== "undefined") {
    let binary = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const chunk = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode(...chunk);
    }
    return btoa(binary);
  }
  // Fallback for Node.js (dev/build)
  const nodeBuffer: Buffer = Buffer.from(bytes);
  return nodeBuffer.toString("base64");
}

// Prepare logo once per worker instance
const logoArrayBuffer = await fetch(`https://kmt.studio/flower.png`).then(
  (res) => res.arrayBuffer(),
);
export const ogLogoDataUrl =
  "data:image/png;base64," + arrayBufferToBase64(logoArrayBuffer);

export function getOgHeaders(): Headers {
  const headers = new Headers();
  headers.set(
    "Cache-Control",
    "public, immutable, no-transform, max-age=31536000",
  );
  return headers;
}

export function createOgImage(
  content: ReactElement,
  options?: { width?: number; height?: number },
): ImageResponse {
  const width = options?.width ?? 1200;
  const height = options?.height ?? 630;

  return new ImageResponse(content, {
    width,
    height,
    fonts: ogFonts as any,
    headers: getOgHeaders(),
  });
}

export function OgBase({ children }: { children: ReactNode }) {
  const colorPair = getRandomTailwindColorPair();
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        background: colorPair.backgroundHex,
        color: colorPair.textHex,
        padding: "50px 150px",
        gap: "8px",
        lineHeight: "1.2",
        fontFamily: "'Noto Sans TC', sans-serif",
      }}
      lang="zh-TW"
    >
      <img
        src={ogLogoDataUrl}
        alt="logo"
        height="500"
        style={{
          position: "absolute",
          bottom: "-100px",
          right: "-25px",
          opacity: 0.125,
          filter: "invert(1) brightness(1.5)",
          mixBlendMode: "multiply",
        }}
      />
      {children}
    </div>
  );
}
