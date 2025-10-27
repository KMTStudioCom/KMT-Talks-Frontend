"use client";
import { useEffect } from "react";
import useJWT from "@/hooks/useJWT";
const API_HOST = process.env.NEXT_PUBLIC_API_HOST;
export default function CourseViewTracker({ courseId }: { courseId: string }) {
  const { jwt } = useJWT();
  useEffect(() => {
    // courseId is a string
    const auth = jwt ? { Authorization: `Bearer ${jwt}` } : ({} as HeadersInit);
    fetch(`${API_HOST}course/${courseId}/content`, {
      headers: {
        "Content-Type": "application/json",
        ...auth,
      },
    });
  });
  return null;
}
