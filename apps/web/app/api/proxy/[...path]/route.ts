import type { NextRequest } from "next/server";

const DEFAULT_LOCAL_API_URL = "http://localhost:4000";
const API_SERVER_URL =
  process.env.API_SERVER_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "development" ? DEFAULT_LOCAL_API_URL : "");

const METHODS_WITH_BODY = new Set(["PATCH", "POST", "PUT", "DELETE"]);

export const dynamic = "force-dynamic";

async function proxyRequest(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  if (!API_SERVER_URL) {
    return Response.json(
      {
        message:
          "Backend API URL is not configured. Set API_SERVER_URL and NEXT_PUBLIC_API_URL in the frontend deployment.",
      },
      { status: 503 },
    );
  }

  const { path } = await params;
  const incomingUrl = new URL(request.url);
  const normalizedPath = path.join("/");
  const targetPath = normalizedPath.startsWith("api/")
    ? `/${normalizedPath}`
    : `/api/${normalizedPath}`;
  const targetUrl = new URL(targetPath, API_SERVER_URL);

  targetUrl.search = incomingUrl.search;

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("connection");
  headers.delete("content-length");

  const init: RequestInit = {
    method: request.method,
    headers,
    redirect: "manual",
  };

  if (METHODS_WITH_BODY.has(request.method)) {
    init.body = await request.arrayBuffer();
  }

  let response: Response;

  try {
    response = await fetch(targetUrl, init);
  } catch {
    return Response.json(
      {
        message:
          "Unable to reach the backend service. Check that API_SERVER_URL points to the deployed API.",
      },
      { status: 503 },
    );
  }

  const responseHeaders = new Headers(response.headers);

  responseHeaders.delete("content-encoding");
  responseHeaders.delete("content-length");

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders,
  });
}

export { proxyRequest as DELETE };
export { proxyRequest as GET };
export { proxyRequest as PATCH };
export { proxyRequest as POST };
export { proxyRequest as PUT };
