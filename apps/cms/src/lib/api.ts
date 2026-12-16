import { getDemoUser } from "./demo";

// The CMS is served under /cms (see next.config.ts basePath).
export const BASE_PATH = "/cms";

/** The API is served from this same origin under /api unless NEXT_PUBLIC_API_URL says otherwise. */
function apiBase(): string {
  if (process.env.NEXT_PUBLIC_API_URL) return process.env.NEXT_PUBLIC_API_URL;
  return typeof window === "undefined" ? "http://localhost:4000" : window.location.origin;
}
const API_PREFIX = "/api/v1";

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined | null>;
}

/** Auth calls that must not trigger a session refresh or a redirect to login. */
const NO_REFRESH = new Set(["/auth/login", "/auth/refresh", "/auth/logout", "/auth/forgot-password", "/auth/reset-password"]);

let refreshing: Promise<boolean> | null = null;

/** Exchanges the refresh cookie for new session cookies. Concurrent callers share one request. */
export function refreshSession(): Promise<boolean> {
  refreshing ??= fetch(`${apiBase().replace(/\/+$/, "")}${API_PREFIX}/auth/refresh`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: "{}",
    cache: "no-store",
  })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

export async function apiFetch<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const { params, ...init } = options;
  const url = new URL(`${apiBase().replace(/\/+$/, "")}${API_PREFIX}${path}`);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }
  }

  const send = () =>
    fetch(url.toString(), {
      ...init,
      credentials: "include",
      // FormData (file uploads) sets its own multipart Content-Type.
      headers: init.body instanceof FormData ? { ...init.headers } : { "Content-Type": "application/json", ...init.headers },
      cache: "no-store",
    });

  let res = await send();

  // The access cookie lasts 15 minutes; renew it once from the refresh cookie
  // and retry, so editors aren't signed out in the middle of their work.
  if (res.status === 401 && typeof window !== "undefined" && !NO_REFRESH.has(path) && (await refreshSession())) {
    res = await send();
  }

  if (
    res.status === 401 &&
    typeof window !== "undefined" &&
    !NO_REFRESH.has(path) &&
    // A demo session has no API access; stay on the page instead of bouncing to login.
    !getDemoUser()
  ) {
    window.location.href = `${BASE_PATH}/login`;
    throw new ApiError(401, "UNAUTHORIZED", "Session expired");
  }

  const body = (await res.json().catch(() => null)) as
    | { success: true; data: T }
    | { success: false; message: string; code: string }
    | null;

  if (!res.ok) {
    throw new ApiError(
      res.status,
      body && !body.success ? body.code : "HTTP_ERROR",
      body && !body.success ? body.message : `Request failed (${res.status})`,
    );
  }
  if (body && typeof body === "object" && "success" in body && body.success) {
    return body.data;
  }
  return body as T;
}
