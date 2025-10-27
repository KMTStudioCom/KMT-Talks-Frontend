export const runtime = "edge";

interface IssueTokenResponse {
  access_token: string;
  token_type: string;
  global_roles: string[];
}

export async function issueToken(jwt: string): Promise<IssueTokenResponse> {
  const apiUrl = `${process.env.NEXT_PUBLIC_API_HOST}auth/verify_and_issue`;

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${jwt}`,
    },
  });

  return response.json();
}
