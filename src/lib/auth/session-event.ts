export const AUTH_SESSION_EXPIRED_EVENT = "kybern:session-expired";

/**
 * Dispatches a global session expired notification across the frontend.
 * Can be triggered when a 401 Unauthorized response is encountered.
 */
export function notifySessionExpired(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(AUTH_SESSION_EXPIRED_EVENT));
  }
}

/**
 * Subscribes a listener to session expired notifications.
 * Returns an unsubscription cleanup function.
 */
export function subscribeToSessionExpired(handler: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handler);
  return () => {
    window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, handler);
  };
}
