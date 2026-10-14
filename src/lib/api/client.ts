import { env } from "@/lib/env";
import { parseErrorResponse } from "@/lib/errors";
import { getCsrfToken, clearCsrfToken, setCsrfToken } from "@/lib/auth/csrf";
import { notifySessionExpired } from "@/lib/auth/session-event";

export type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

export interface ApiRequestOptions {
  csrfRetried?: boolean;
  responseType?: "json" | "blob";
  method?: HttpMethod;
  body?: unknown;
  signal?: AbortSignal;
  idempotencyKey?: string;
  headers?: Record<string, string>;
  searchParams?: Record<string, string | number | boolean | undefined | null>;
}

let recoveringCSRF: Promise<string> | null = null;
export function recoverBrowserCSRF(): Promise<string> {
  if (!recoveringCSRF) {
    recoveringCSRF = apiClient<
      import("./schema").components["schemas"]["BrowserCSRFSuccess"]
    >("/v1/auth/csrf")
      .then((result) => {
        setCsrfToken(result.data.csrfToken);
        return result.data.csrfToken;
      })
      .finally(() => {
        recoveringCSRF = null;
      });
  }
  return recoveringCSRF;
}
const recoveringApplicationCSRF = new Map<string, Promise<string>>();
function applicationAudience(path: string): "auto" | "applicant" | null {
  if (path === "/v1/academy/application-access/logout") return "applicant";
  if (
    path.startsWith("/v1/academy/applications/") ||
    path.startsWith("/v1/academy/enrollments/")
  )
    return "auto";
  return null;
}
function recoverApplicationCSRF(
  audience: "auto" | "applicant",
): Promise<string> {
  const existing = recoveringApplicationCSRF.get(audience);
  if (existing) return existing;
  const pending = apiClient<
    import("./schema").components["schemas"]["BrowserCSRFSuccess"]
  >("/v1/academy/application-access/csrf", { searchParams: { audience } })
    .then((result) => result.data.csrfToken)
    .finally(() => recoveringApplicationCSRF.delete(audience));
  recoveringApplicationCSRF.set(audience, pending);
  return pending;
}
function needsSessionCSRF(path: string): boolean {
  return ![
    "/v1/auth/login",
    "/v1/auth/password-reset/",
    "/v1/auth/password-setup/",
    "/v1/auth/email-verification/",
    "/v1/identity/invitations/accept",
    "/v1/academy/application-access/",
    "/v1/academy/applications/",
    "/v1/academy/enrollments/",
  ].some((prefix) => path.startsWith(prefix));
}

function generateRequestId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Authoritative central API transport for Kybern V2 frontends.
 * Follows ADR-002 and Frontend Playbook Section 5:
 * - Credentials included for HttpOnly Gateway cookies
 * - In-memory CSRF injection on mutating operations
 * - Request correlation via X-Request-ID
 * - Envelope and error normalization
 */
export async function apiClient<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    responseType = "json",
    method = "GET",
    body,
    signal,
    idempotencyKey,
    headers: customHeaders = {},
    searchParams,
  } = options;

  let baseOrigin = env.NEXT_PUBLIC_API_ORIGIN.replace(/\/$/, "");
  if (
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1") &&
    baseOrigin.includes("ngrok")
  ) {
    baseOrigin = "http://localhost:8080";
  }
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const fullUrl = new URL(`${baseOrigin}${normalizedPath}`);

  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      if (value !== undefined && value !== null) {
        fullUrl.searchParams.set(key, String(value));
      }
    }
  }

  const requestId = generateRequestId();
  const headers: Record<string, string> = {
    Accept: "application/json",
    "X-Request-ID": requestId,
    ...customHeaders,
  };

  const isMutating = ["POST", "PUT", "PATCH", "DELETE"].includes(method);

  const hasCustomCSRF = Object.keys(customHeaders).some(
    (key) => key.toLowerCase() === "x-csrf-token",
  );
  const applicantAudience = applicationAudience(normalizedPath);
  let requestCSRF = getCsrfToken();
  if (isMutating && !hasCustomCSRF) {
    if (applicantAudience) {
      // Resolve the cookie audience for this request without replacing the Identity nonce.
      requestCSRF = await recoverApplicationCSRF(applicantAudience);
    } else if (needsSessionCSRF(normalizedPath) && !requestCSRF) {
      requestCSRF = await recoverBrowserCSRF();
    }
  }
  if (isMutating) {
    if (requestCSRF && !hasCustomCSRF) headers["X-CSRF-Token"] = requestCSRF;
    if (idempotencyKey) {
      headers["X-Idempotency-Key"] = idempotencyKey;
    }
  }

  let requestBody: BodyInit | undefined;
  if (body !== undefined && body !== null) {
    if (typeof FormData !== "undefined" && body instanceof FormData) {
      requestBody = body; // Browser supplies the multipart boundary.
    } else {
      headers["Content-Type"] = "application/json";
      requestBody = JSON.stringify(body);
    }
  }

  const response = await fetch(fullUrl.toString(), {
    method,
    headers,
    body: requestBody,
    credentials: "include", // Essential for HttpOnly Gateway session cookies
    signal,
  });

  if (!response.ok) {
    const error = await parseErrorResponse(response, requestId);
    if (
      error.code === "CSRF_VALIDATION_FAILED" &&
      isMutating &&
      (needsSessionCSRF(normalizedPath) || applicantAudience !== null) &&
      !options.csrfRetried &&
      !hasCustomCSRF
    ) {
      if (!applicantAudience) {
        clearCsrfToken();
        await recoverBrowserCSRF();
      }
      return apiClient<T>(path, { ...options, csrfRetried: true });
    }

    if (
      response.status === 401 &&
      needsSessionCSRF(normalizedPath) &&
      normalizedPath !== "/v1/auth/me" &&
      normalizedPath !== "/v1/auth/logout"
    ) {
      clearCsrfToken();
      notifySessionExpired();
    }
    throw error;
  }

  if (responseType === "blob") return (await response.blob()) as T;

  if (response.status === 204 || response.status === 205) {
    return undefined as unknown as T;
  }

  if (typeof response.text === "function") {
    const text = await response.text();
    if (!text) {
      return undefined as unknown as T;
    }
    try {
      return JSON.parse(text) as T;
    } catch {
      return text as unknown as T;
    }
  }

  if (typeof response.json === "function") {
    const json = await response.json();
    return json as T;
  }

  return undefined as unknown as T;
}
