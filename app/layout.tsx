import type { Metadata } from "next";
import "./globals.css";
import { ReactQueryClientProvider } from "@/components/ReactQueryClientProvider";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { Toaster } from "@/components/ui/sonner";
import RefreshToken from "@/components/RefreshToken";
import { GoogleTagManager } from "@next/third-parties/google";
import SiteIntroMount from "@/components/SiteIntro";

export const metadata: Metadata = {
  title: {
    template: "%s | KMT Talks",
    default: "KMT Talks",
  },
  description:
    "我們致力於提供優質的教育資源，提供高品質的課程和資源，讓知識無界限地傳播。",
};
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW">
      <head>
        {/* Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Emoji:wght@300..700&family=Noto+Sans+TC:wght@100..900&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap"
          rel="stylesheet"
        />
        <link rel="preconnect" href="https://rsms.me/" />
        <link rel="stylesheet" href="https://rsms.me/inter/inter.css" />
        {/* Analytics */}
        <GoogleTagManager gtmId="G-1BYGWCSY7K" />
      </head>
      <body className="bg-bg text-text">
        <ReactQueryClientProvider>
          <NuqsAdapter>
            {children}
            {/* 全域網站介紹 Dialog 掛載點 */}
            <SiteIntroMount />
            <Toaster richColors />
            <RefreshToken />
          </NuqsAdapter>
        </ReactQueryClientProvider>
      </body>
    </html>
  );
}
