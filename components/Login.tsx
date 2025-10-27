"use client";
import LogIn from "./icon/LogIn";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { handleRedirect } from "@/lib/utils";

export default function Login() {
  function handleLoginRedirect() {
    handleRedirect();
  }
  return (
    <motion.div
      className="flex flex-col items-center justify-center gap-2 py-10"
      initial={{ y: 10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <LogIn size={48} />
      <div className="text-center text-2xl font-semibold tracking-wide text-balance">
        您尚未登入
      </div>
      <div className="text-center text-balance">
        登入後即可觀賞 KMT Talks 帶來的精彩內容！
      </div>
      <div>
        <Button className="mt-2" onClick={handleLoginRedirect}>
          登入
        </Button>
      </div>
    </motion.div>
  );
}
