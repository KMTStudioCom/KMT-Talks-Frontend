"use client";
import Link from "next/link";
import { Menu } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import UserAvatar from "@/components/UserAvatar";
import useJWT from "@/hooks/useJWT";
import { Button } from "@/components/ui/button";
import Search from "@/components/Search";
import { handleRedirect } from "@/lib/utils";

export default function Nav() {
  function handleLoginRedirect() {
    handleRedirect();
  }
  const { jwtData } = useJWT();
  const [menu, setMenu] = useState(false);
  return (
    <nav className="shadow-simple bg-surface-1/97.5 sticky top-0 z-10 w-full backdrop-blur-sm">
      <div className="relative container flex h-14 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link
            className="font-logo flex items-center gap-1 text-xl text-slate-800 hover:opacity-80 active:opacity-60 dark:text-slate-100"
            href="/"
          >
            KMT Talks
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-normal tracking-tight text-slate-500">
              Beta
            </span>
          </Link>
          <div className="hidden items-center gap-6 md:flex">
            <NavLink href="/courses">所有課程</NavLink>
          </div>
        </div>
        <div className="hidden items-center gap-6 md:flex">
          <Search />
          {jwtData && (
            <Link
              href="/user"
              className="flex size-10 items-center justify-center rounded-full bg-slate-100 text-slate-500"
            >
              <UserAvatar />
            </Link>
          )}
          {!jwtData && (
            <Button size="sm" className="w-16" onClick={handleLoginRedirect}>
              登入
            </Button>
          )}
        </div>
        <button
          className="flex h-12 items-center justify-center text-slate-500 md:hidden"
          onClick={() => setMenu(!menu)}
        >
          <Menu size={24} />
        </button>
      </div>
      <AnimatePresence>
        {menu && (
          <motion.div
            className="z-20 overflow-hidden md:hidden"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onClick={() => setMenu(false)}
          >
            <div className="container flex flex-col gap-3 py-4 text-lg">
              <NavLink href="/courses">所有課程</NavLink>
              {jwtData && <NavLink href="/user">個人中心</NavLink>}
              {!jwtData && (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleLoginRedirect}
                >
                  登入
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group relative text-slate-700 transition-colors duration-300 hover:text-slate-900 active:text-slate-600 dark:text-slate-200 dark:hover:text-slate-300"
    >
      {children}
      <span className="absolute right-0 bottom-0 left-0 m-auto h-0.5 w-0 bg-slate-900 transition-all duration-300 md:group-hover:w-full dark:bg-slate-200"></span>
    </Link>
  );
}
