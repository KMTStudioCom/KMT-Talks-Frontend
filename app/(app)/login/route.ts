import { NextResponse, type NextRequest } from "next/server";
import { redirect } from "next/navigation";
import { issueToken } from "./authUtils";

function setAccessTokenCookie(
  response: NextResponse,
  access_token: string,
): void {
  response.cookies.set("access_token", access_token, {
    maxAge: 60 * 60 * 60, // 60 hours
    path: "/",
    sameSite: "strict",
  });
}

function createRedirectResponse(req: NextRequest): NextResponse {
  return NextResponse.redirect(new URL("/", req.url), {
    status: 302,
  });
}

export async function GET(req: NextRequest) {
  const jwt = req.nextUrl.searchParams.get("jwt");
  if (jwt === null) {
    return redirect("/login");
  }

  const { access_token } = await issueToken(jwt);
  const response = createRedirectResponse(req);
  setAccessTokenCookie(response, access_token);

  return response;
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const token = formData.get("token") as string;
  const { access_token } = await issueToken(token);

  const response = createRedirectResponse(req);
  setAccessTokenCookie(response, access_token);

  return response;
}
