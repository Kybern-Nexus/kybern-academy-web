import { env } from "@/lib/env";
import { parseErrorResponse } from "@/lib/errors";
import { getCsrfToken, clearCsrfToken } from "@/lib/auth/csrf";
import { notifySessionExpired } from "@/lib/auth/session-event";

export type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

export interface ApiRequestOptions {
  responseType?: "json" | "blob";
  method?: HttpMethod;
  body?: unknown;
  signal?: AbortSignal;
  idempotencyKey?: string;
  headers?: Record<string, string>;
  searchParams?: Record<string, string | number | boolean | undefined | null>;
}

function generateRequestId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

function canExpireIdentitySession(path: string): boolean {
  // Anonymous Identity checks and applicant-cookie failures are not evidence
  // that a signed-in Identity session expired.
  return ![
    "/v1/auth/me",
    "/v1/auth/login",
    "/v1/auth/logout",
    "/v1/auth/password-reset/",
    "/v1/auth/password-setup/",
    "/v1/auth/email-verification/",
    "/v1/identity/invitations/accept",
    "/v1/academy/application-access/",
    "/v1/academy/applications/",
  ].some((prefix) =>
    prefix.endsWith("/") ? path.startsWith(prefix) : path === prefix,
  );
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

  if (isMutating) {
    const csrfToken = getCsrfToken();
    if (csrfToken) {
      headers["X-CSRF-Token"] = csrfToken;
    }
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
    if (response.status === 401 && canExpireIdentitySession(normalizedPath)) {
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
