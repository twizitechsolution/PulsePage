"use client";

let cachedCsrf = "";

export function setClientCsrf(token: string) {
  cachedCsrf = token || "";
  if (typeof window !== "undefined" && token) {
    try {
      sessionStorage.setItem("pp_csrf", token);
    } catch {}
  }
}

function getCsrf(): string {
  if (cachedCsrf) return cachedCsrf;
  if (typeof window !== "undefined") {
    try {
      const s = sessionStorage.getItem("pp_csrf");
      if (s) {
        cachedCsrf = s;
        return s;
      }
    } catch {}
  }
  return "";
}

export async function ensureClientCsrf(): Promise<string> {
  let token = getCsrf();
  if (!token) {
    const me = await fetch("/api/me", { credentials: "same-origin" })
      .then((r) => r.json())
      .catch(() => null);
    if (me?.csrf) {
      setClientCsrf(me.csrf);
      token = me.csrf;
    }
  }
  return token;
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

  if (method !== "GET" && !url.startsWith("/api/auth/")) {
    const token = await ensureClientCsrf();
    if (token) {
      headers["X-CSRF-Token"] = token;
    }
  }

  const res = await fetch(url, {
    method,
    credentials: "same-origin",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => ({ error: "Unexpected server response." }));
  if (data?.csrf) {
    setClientCsrf(data.csrf);
  }
  if (!res.ok) {
    const err = new Error(data?.error || "Request failed") as Error & { code?: string };
    err.code = data?.code;
    throw err;
  }
  return data as T;
}
