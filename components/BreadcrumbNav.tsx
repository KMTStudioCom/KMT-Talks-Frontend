"use client";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { useCourseInfo, useCourseContent } from "@/hooks/useAPI";

interface BreadcrumbItem {
  label: string;
  href: string;
  isDynamic?: boolean;
}

function getBreadcrumbItems(
  pathname: string,
  dynamicData: Record<string, string>,
): BreadcrumbItem[] {
  const items: BreadcrumbItem[] = [];

  // 始終從首頁開始
  items.push({ label: "首頁", href: "/" });

  // 移除開頭和結尾的斜杠，然後分割路徑
  const pathSegments = pathname.replace(/^\/|\/$/g, "").split("/");

  if (pathSegments.length === 0 || pathSegments[0] === "") {
    return items;
  }

  // 構建麵包屑項目
  let currentPath = "";

  for (let i = 0; i < pathSegments.length; i++) {
    const segment = pathSegments[i];
    currentPath += `/${segment}`;

    // 特殊處理某些路徑
    if (segment === "course" && i + 1 < pathSegments.length) {
      const courseId = pathSegments[i + 1];
      const courseName = dynamicData[`course-${courseId}`] || "課程";
      items.push({ label: "所有課程", href: "/courses" });
      items.push({
        label: courseName,
        href: `/course/${courseId}`,
        isDynamic: true,
      });

      // 檢查是否有內容ID（章節）
      if (i + 2 < pathSegments.length && /^\d+$/.test(pathSegments[i + 2])) {
        const contentId = pathSegments[i + 2];
        // 優先使用課程名稱，如果沒有則使用默認值
        const displayCourseName = dynamicData[`course-${courseId}`] || "課程";
        const contentName = dynamicData[`content-${contentId}`] || "章節";

        // 確保課程名稱正確顯示
        if (
          items.length >= 2 &&
          items[items.length - 1].href === `/course/${courseId}`
        ) {
          items[items.length - 1].label = displayCourseName;
        }

        items.push({
          label: contentName,
          href: `/course/${courseId}/${contentId}`,
          isDynamic: true,
        });
        i += 2; // 跳過課程ID和內容ID
      } else {
        i++; // 只跳過課程ID
      }
      continue;
    }

    if (segment === "courses") {
      items.push({ label: "所有課程", href: "/courses" });
      continue;
    }

    if (segment === "channel" && i + 1 < pathSegments.length) {
      const channelId = pathSegments[i + 1];
      const channelName = dynamicData[`channel-${channelId}`] || "頻道";
      items.push({
        label: channelName,
        href: `/channel/${channelId}`,
        isDynamic: true,
      });
      i++; // 跳過下一個段（頻道ID）
      continue;
    }

    if (segment === "channels") {
      items.push({ label: "所有頻道", href: "/channels" });
      continue;
    }

    if (segment === "about") {
      items.push({ label: "關於我們", href: "/about" });
      continue;
    }

    if (segment === "user") {
      items.push({ label: "個人中心", href: "/user" });

      if (
        i + 1 < pathSegments.length &&
        pathSegments[i + 1] === "transactions"
      ) {
        const transactionsPath = currentPath + "/transactions";
        items.push({ label: "交易記錄", href: transactionsPath });
        i++; // 跳過 transactions 段
      }

      continue;
    }

    if (segment === "submission") {
      items.push({ label: "投稿", href: "/submission" });
      continue;
    }

    if (segment === "privacy-policy") {
      items.push({ label: "隱私政策", href: "/privacy-policy" });
      continue;
    }

    if (segment === "terms") {
      items.push({ label: "服務條款", href: "/terms" });
      continue;
    }

    if (segment === "logout") {
      items.push({ label: "登出", href: "/logout" });
      continue;
    }

    if (segment === "login") {
      items.push({ label: "登入", href: "/login" });
      continue;
    }

    // 跳過動態路由參數（如 [id], [contentid] 等）
    if (segment.startsWith("[") && segment.endsWith("]")) {
      continue;
    }

    // 對於其他情況，嘗試格式化段名稱
    const formattedLabel = segment
      .replace(/-/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());

    items.push({
      label: formattedLabel,
      href: currentPath,
    });
  }

  return items;
}

export default function BreadcrumbNav() {
  const pathname = usePathname();
  const [dynamicData, setDynamicData] = useState<Record<string, string>>({});

  // 獲取課程信息
  const courseMatch = pathname.match(/\/course\/(\d+)/);
  const courseId = courseMatch ? courseMatch[1] : null;

  // 獲取內容信息（章節ID）
  const contentMatch = pathname.match(/\/course\/\d+\/(\d+)/);
  const contentId = contentMatch ? contentMatch[1] : null;

  const courseEnabled = !!courseId;
  const contentEnabled = !!contentId;
  const courseIdParam = courseId ? String(parseInt(courseId)) : "";

  // 使用 API hooks 獲取數據
  const { data: courseData } = useCourseInfo(courseIdParam, {
    enabled: courseEnabled,
  });
  const { data: courseContentData } = useCourseContent(courseIdParam, {
    enabled: contentEnabled,
  });

  useEffect(() => {
    const newData: Record<string, string> = {};

    if (courseData?.name) {
      newData[`course-${courseId}`] = courseData.name;
    }

    // 從課程內容中查找對應的章節
    if (courseContentData && contentId) {
      const content = courseContentData.find(
        (item) => item.id === parseInt(contentId),
      );
      if (content?.title) {
        newData[`content-${contentId}`] = content.title;
      }
    }

    setDynamicData((prev) => ({ ...prev, ...newData }));
  }, [courseData, courseContentData, courseId, contentId]);

  // 首頁和投稿頁面不顯示麵包屑
  if (pathname === "/" || pathname.startsWith("/submission/")) {
    return null;
  }

  const items = getBreadcrumbItems(pathname, dynamicData);

  // 如果只有首頁，也不顯示
  if (items.length <= 1) {
    return null;
  }

  return (
    <div className="container mx-auto pb-4">
      <Breadcrumb>
        <BreadcrumbList>
          {items.map((item, index) => {
            const isLast = index === items.length - 1;

            return (
              <Fragment key={item.href}>
                <BreadcrumbItem>
                  {isLast ? (
                    <BreadcrumbPage
                      className="max-w-[10em] truncate"
                      title={item.label}
                    >
                      {item.label}
                    </BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link
                        href={item.href}
                        className="max-w-[10em] truncate"
                        title={item.label}
                      >
                        {item.label}
                      </Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {!isLast && <BreadcrumbSeparator />}
              </Fragment>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
}
