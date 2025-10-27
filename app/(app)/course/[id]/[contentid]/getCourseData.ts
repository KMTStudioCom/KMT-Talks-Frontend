export const runtime = "edge";

import type { Course, CourseContent } from "@/hooks/useAPI";

const API_HOST = process.env.NEXT_PUBLIC_API_HOST;

export async function getCourseInfo(id: number): Promise<Course> {
  const response = await fetch(`${API_HOST}course/${id}/info`);
  
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Course not found');
    }
    throw new Error(`Failed to fetch course info: ${response.status}`);
  }
  
  const json: Course = await response.json();
  return json;
}

interface CourseContentListResponse {
  data: CourseContent[];
  count?: number;
}

export async function getCourseContent(
  id: number,
): Promise<CourseContentListResponse> {
  const response = await fetch(
    `${API_HOST}course/${id}/content?items_per_page=500`,
  );
  
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Course content not found');
    }
    throw new Error(`Failed to fetch course content: ${response.status}`);
  }
  
  const json = await response.json();
  return json as CourseContentListResponse;
}
