export const runtime = "edge";

import type { Course, CourseContent, Group } from "@/hooks/useAPI";

export async function getCourseInfo(id: string): Promise<Course> {
  const API_HOST = process.env.NEXT_PUBLIC_API_HOST;
  const res = await fetch(`${API_HOST}course/${id}/info`);
  
  if (!res.ok) {
    if (res.status === 404) {
      throw new Error('Course not found');
    }
    throw new Error(`Failed to fetch course info: ${res.status}`);
  }
  
  const json: Course = await res.json();
  return json;
}

export async function getCourseContent(id: string): Promise<CourseContent[]> {
  const API_HOST = process.env.NEXT_PUBLIC_API_HOST;
  const res = await fetch(`${API_HOST}course/${id}/content?items_per_page=500`);
  
  if (!res.ok) {
    if (res.status === 404) {
      throw new Error('Course content not found');
    }
    throw new Error(`Failed to fetch course content: ${res.status}`);
  }
  
  const json: unknown = await res.json();
  if (
    typeof json !== "object" ||
    json === null ||
    !("data" in json) ||
    !Array.isArray((json as any).data)
  ) {
    throw new Error("Invalid response format");
  }
  return (json as { data: CourseContent[] }).data;
}

export async function getGroupInfo(id: string): Promise<Group> {
  const API_HOST = process.env.NEXT_PUBLIC_API_HOST;
  const res = await fetch(`${API_HOST}group/id/${id}`);
  
  if (!res.ok) {
    if (res.status === 404) {
      throw new Error('Group not found');
    }
    throw new Error(`Failed to fetch group info: ${res.status}`);
  }
  
  const json: Group = await res.json();
  return json;
}
