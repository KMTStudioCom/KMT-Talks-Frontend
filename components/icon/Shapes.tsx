"use client";
import { useAnimate } from "motion/react";
import { useEffect } from "react";
export default function Shapes({
  size = 24,
  strokeWidth = 1.5,
  ...props
}: { size?: number } & React.SVGProps<SVGSVGElement>) {
  const [scope, animate] = useAnimate();

  useEffect(() => {
    animate(
      "path",
      {
        opacity: [0, 1],
        scale: [0.8, 1],
        rotate: [10 * (Math.random() > 0.5 ? 1 : -1), 0],
        pathLength: [0, 1],
      },
      {
        duration: 0.2,
        ease: `easeOut`,
      },
    );

    animate(
      "rect",
      {
        x: [6.5, 3],
        y: [17.5, 14],
        width: [0, 7],
        height: [0, 7],
      },
      {
        duration: 0.2,
        delay: 0.15,
        ease: `easeOut`,
      },
    );
    animate(
      "circle",
      {
        r: [0, 3.5],
        opacity: [0, 1],
      },
      {
        duration: 0.2,
        delay: 0.3,
        ease: `easeOut`,
      },
    );
    animate(
      scope.current,
      {
        scale: [0.5, 1],
        rotate: [
          (Math.random() > 0.5 ? 45 : 90) * (Math.random() > 0.5 ? 1 : -1),
          0,
        ],
      },
      {
        duration: 0.5,
        ease: `easeOut`,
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
      strokeLinecap="round"
      strokeLinejoin="round"
      className="lucide lucide-shapes"
      ref={scope}
      strokeWidth={strokeWidth}
      {...props}
    >
      <path d="M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <circle cx="17.5" cy="17.5" r="3.5" />
    </svg>
  );
}
