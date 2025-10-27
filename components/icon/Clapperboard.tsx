"use client";
import { useAnimate, motion } from "motion/react";
import { useEffect } from "react";
export default function Clapperboard({
  size = 24,
  ...props
}: { size?: number } & React.SVGProps<SVGSVGElement>) {
  const [scope, animate] = useAnimate();

  useEffect(() => {
    animate([
      [
        ".clapper",
        {
          rotate: [0, 16, 0],
          translateX: [0, 2.1, 0],
          translateY: [0, 2.1, 0],
        },
        {
          duration: 0.25,
          ease: "easeOut",
        },
      ],
    ]);
  });

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      ref={scope}
      {...props}
    >
      <motion.g
        className="clapper"
        style={{
          transformOrigin: "left bottom",
        }}
      >
        <path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z" />
        <path d="m6.2 5.3 3.1 3.9" />
        <path d="m12.4 3.4 3.1 4" />
      </motion.g>
      <path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    </svg>
  );
}
