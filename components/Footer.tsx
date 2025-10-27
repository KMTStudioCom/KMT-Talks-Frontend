"use client";
import Link from "next/link";
import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionTemplate,
} from "motion/react";
export default function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer>
      <FooterLogo />
      <div className="container flex flex-col-reverse items-center justify-between gap-2 py-4 md:flex-row">
        <div className="text-sm text-slate-500">
          &copy; KMT Studio {currentYear}, All Rights Reserved.
        </div>
        <div className="flex items-center gap-4 text-sm text-slate-500">
          <FooterLink href="/about">關於</FooterLink>
          <FooterLink href="/terms">服務條款</FooterLink>
          <FooterLink href="/privacy-policy">隱私權政策</FooterLink>
        </div>
      </div>
    </footer>
  );
}
function FooterLink({
  children,
  href,
}: {
  children: React.ReactNode;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="text-sm text-slate-500 underline underline-offset-2"
    >
      {children}
    </Link>
  );
}
function FooterLogo() {
  const logoRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: logoRef,
    offset: ["start end", "end end"],
  });
  const logoMask = useTransform(scrollYProgress, [0.8, 1], [80, 10]);
  const logoOpacity = useTransform(scrollYProgress, [0.8, 1], [0.05, 0.2]);
  const maskImage = useMotionTemplate`linear-gradient(to bottom, #000 ${logoMask}%, transparent 80%)`;
  return (
    <div className="pointer-events-none w-full translate-y-[min(4vw,60px)] overflow-hidden select-none dark:opacity-30">
      <motion.div
        className="font-logo text-center text-[min(16vw,250px)] leading-[1em] text-transparent"
        style={{
          maskImage: maskImage,
          WebkitTextStroke: "1px #444",
          opacity: logoOpacity,
        }}
        ref={logoRef}
      >
        KMT Talks
      </motion.div>
    </div>
  );
}
