import type { AuthResponse } from "./types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "development" ? "http://localhost:4000" : "");

function getApiUrl() {
  if (!API_URL) {
    return "/api/proxy";
  }

  if (typeof window === "undefined") {
    return API_URL;
  }

  try {
    const targetUrl = new URL(API_URL, window.location.origin);
    const isLocalTarget =
      targetUrl.hostname === "localhost" || targetUrl.hostname === "127.0.0.1";

    if (isLocalTarget && targetUrl.origin !== window.location.origin) {
      return "/api/proxy";
    }
  } catch {
    return API_URL;
  }

  return API_URL;
}

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

type ApiFetchOptions = Omit<RequestInit, "body" | "headers"> & {
  body?: BodyInit | FormData | null;
  json?: unknown;
  token?: string | null;
  headers?: HeadersInit;
};

export async function apiFetch<T>(
  path: string,
  { json, token, headers, body, ...options }: ApiFetchOptions = {},
) {
  const requestHeaders = new Headers(headers);

  if (token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  let requestBody: BodyInit | FormData | null | undefined = body;

  if (json !== undefined) {
    requestHeaders.set("Content-Type", "application/json");
    requestBody = JSON.stringify(json);
  }

  let response: Response;

  try {
    response = await fetch(`${getApiUrl()}${path}`, {
      ...options,
      headers: requestHeaders,
      body: requestBody,
      cache: options.cache ?? "no-store",
    });
  } catch (error) {
    throw new ApiError(
      error instanceof Error
        ? "Unable to reach the backend service right now."
        : "Unable to complete the request right now.",
      0,
    );
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && typeof window !== "undefined") {
      clearAuthSession();
      window.dispatchEvent(new Event("moms-auth-expired"));
    }

    throw new ApiError(
      payload?.message ?? "Request failed",
      response.status,
      payload?.details,
    );
  }

  return payload as T;
}

export function persistAuthSession(payload: AuthResponse) {
  localStorage.setItem("moms-auth", JSON.stringify(payload));
}

export function readAuthSession() {
  const rawValue = localStorage.getItem("moms-auth");

  if (!rawValue) return null;

  try {
    return JSON.parse(rawValue) as AuthResponse;
  } catch {
    return null;
  }
}

export function clearAuthSession() {
  localStorage.removeItem("moms-auth");
}
