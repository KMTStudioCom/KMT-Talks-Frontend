"use client";
import { useAnimate } from "motion/react";
import { useEffect } from "react";
export default function LogIn({
  size = 24,
  ...props
}: { size?: number } & React.SVGProps<SVGSVGElement>) {
  const [scope, animate] = useAnimate();

  useEffect(() => {
    animate([
      [
        "polyline, line",
        {
          opacity: [0, 1],
        },
        {
          duration: 0.25,
          ease: "easeOut",
        },
      ],
      [
        "path",
        {
          opacity: [0, 1],
          pathLength: [0, 1],
          strokeDasharray: ["0 1", "1 1"],
        },
        {
          duration: 0.25,
          ease: "easeOut",
        },
      ],
    ]);
    animate(
      scope.current,
      {
        x: [-size, 0],
      },
      {
        duration: 0.5,
        ease: "easeOut",
      },
    );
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
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <polyline points="10 17 15 12 10 7" />
      <line x1="15" x2="3" y1="12" y2="12" />
    </svg>
  );
}
