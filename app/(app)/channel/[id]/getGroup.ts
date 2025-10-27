import type { Group } from "@/hooks/useAPI";

export async function getGroup(id: string): Promise<Group> {
  const API_HOST = process.env.NEXT_PUBLIC_API_HOST;
  const res = await fetch(`${API_HOST}group/id/${id}`);
  
  if (!res.ok) {
    if (res.status === 404) {
      throw new Error('Group not found');
    }
    throw new Error(`Failed to fetch group info: ${res.status}`);
  }
  
  const data: Group = await res.json();
  return data;
}
