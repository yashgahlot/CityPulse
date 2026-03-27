import type { AuthResponse } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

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

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: requestHeaders,
    body: requestBody,
    cache: options.cache ?? "no-store",
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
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
