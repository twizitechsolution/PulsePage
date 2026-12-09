"use client";

let cachedCsrf = "";

export function setClientCsrf(token: string) {
  cachedCsrf = token || "";
}

export async function apiFetch<T = unknown>(
  url: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const method = options.method || "GET";
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (method !== "GET" && cachedCsrf) {
    headers["X-CSRF-Token"] = cachedCsrf;
  }

  const res = await fetch(url, {
    method,
    credentials: "same-origin",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => ({ error: "Unexpected server response." }));
  if (data?.csrf) {
    cachedCsrf = data.csrf;
  }
  if (!res.ok) {
    const err = new Error(data?.error || "Request failed") as Error & { code?: string };
    err.code = data?.code;
    throw err;
  }
  return data as T;
}
