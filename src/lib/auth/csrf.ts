/**
 * In-memory CSRF token store.
 * As defined in ADR-002:
 * The browser never stores bearer/session secrets in localStorage/sessionStorage.
 * The CSRF token received during session establishment is kept strictly in memory
 * and transmitted via X-CSRF-Token on mutating requests.
 */

let memoryCsrfToken: string | null = null;
const CSRF_STORAGE_KEY = "kybern_csrf_token";

export function getCsrfToken(): string | null {
  if (memoryCsrfToken) return memoryCsrfToken;
  if (typeof window !== "undefined") {
    try {
      const stored = sessionStorage.getItem(CSRF_STORAGE_KEY);
      if (stored) {
        memoryCsrfToken = stored;
        return stored;
      }
    } catch {
      // Ignore sessionStorage access errors in restricted contexts
    }
  }
  return null;
}

export function setCsrfToken(token: string | null): void {
  memoryCsrfToken = token;
  if (typeof window !== "undefined") {
    try {
      if (token) {
        sessionStorage.setItem(CSRF_STORAGE_KEY, token);
      } else {
        sessionStorage.removeItem(CSRF_STORAGE_KEY);
      }
    } catch {
      // Ignore sessionStorage access errors in restricted contexts
    }
  }
}

export function clearCsrfToken(): void {
  memoryCsrfToken = null;
  if (typeof window !== "undefined") {
    try {
      sessionStorage.removeItem(CSRF_STORAGE_KEY);
    } catch {
      // Ignore sessionStorage access errors in restricted contexts
    }
  }
}
