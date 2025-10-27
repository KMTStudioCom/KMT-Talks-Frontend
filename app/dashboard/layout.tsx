"use client";
import { LucideIcon, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { twMerge } from "tailwind-merge";
import { usePathname } from "next/navigation";
import usePermissions from "@/hooks/usePermissions";
import Error from "@/components/Error";

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { hasAdminAccess, getAccessibleFeatures } = usePermissions();

  const accessibleFeatures = getAccessibleFeatures();

  return hasAdminAccess() ? (
    <div className="grid h-svh grid-cols-[64px_1fr] md:grid-cols-[250px_1fr]">
      <div className="shadow-simple bg-surface-1 flex flex-col gap-0.5 overflow-y-auto py-2.5">
        <Link
          className="group font-logo relative hidden gap-3 px-5 pb-2.5 text-xl text-slate-800 hover:opacity-80 active:opacity-60 md:flex dark:text-white"
          href="/dashboard"
        >
          KMT Talks
        </Link>

        {/* 動態生成菜單項目 */}
        {accessibleFeatures.map((feature) => (
          <MenuItem
            key={feature.key}
            href={feature.href}
            Icon={feature.icon}
            activeExact={feature.activeExact}
          >
            {feature.title}
          </MenuItem>
        ))}

        <div className="flex-1" />
        <MenuItem href="/" Icon={ArrowLeft} activeExact>
          返回 KMT Talks
        </MenuItem>
      </div>
      <main className="bg-bg h-svh overflow-y-auto p-4">{children}</main>
    </div>
  ) : (
    <>
      <Link
        className="font-logo flex items-center gap-3 px-5 py-2.5 text-xl text-slate-800 hover:opacity-80 active:opacity-60 dark:text-white"
        href="/"
      >
        <ArrowLeft size={20} strokeWidth={2.5} />
        KMT Talks
      </Link>
      <Error title="權限不足" message="請聯繫管理員申請相應權限以存取此頁面" />
    </>
  );
}

function MenuItem({
  href,
  Icon,
  children,
  activeExact = false,
}: {
  children: React.ReactNode;
  Icon?: LucideIcon;
  href: string;
  activeExact?: boolean;
}) {
  const pathname = usePathname();
  const active = activeExact ? pathname === href : pathname.startsWith(href);
  return (
    <Link
      href={href}
      className={twMerge(
        "relative mx-0.5 flex flex-col items-center gap-2 rounded-md px-1 py-1.5 text-center transition-all md:mx-2 md:flex-row md:gap-3 md:px-3 md:py-2 md:text-left",
        "active:scale-98",
        active
          ? "bg-linear-to-r from-slate-200 to-slate-200/50 font-semibold text-slate-800 shadow-xl shadow-slate-300/10 dark:from-slate-700/70 dark:to-slate-400/10 dark:text-white dark:shadow-slate-700/10"
          : "bg-linear-to-r text-slate-600 hover:from-slate-100 hover:to-slate-100/50 dark:text-slate-200 dark:hover:from-slate-700/35 dark:hover:to-slate-400/5",
      )}
    >
      {Icon && (
        <Icon
          className="hidden md:block"
          size={20}
          strokeWidth={active ? 2.5 : 2}
        />
      )}
      {Icon && (
        <Icon className="md:hidden" size={24} strokeWidth={active ? 2 : 1.5} />
      )}
      {!Icon && <div className="size-5"></div>}
      <span className="text-[10px] text-balance md:text-base">{children}</span>
    </Link>
  );
}
