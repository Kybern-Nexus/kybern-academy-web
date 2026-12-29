import { apiClient } from "@/lib/api/client";
import { setCsrfToken, clearCsrfToken, getCsrfToken } from "@/lib/auth/csrf";
import { isKybernApiError } from "@/lib/errors";
import type { components } from "@/lib/api/schema";

export type User = components["schemas"]["User"];
export type LoginData = components["schemas"]["LoginData"];
export type LoginSuccess = components["schemas"]["LoginSuccess"];
export type CurrentUserData = components["schemas"]["CurrentUserData"];
export type CurrentUserSuccess = components["schemas"]["CurrentUserSuccess"];
export type WorkspaceAccess = components["schemas"]["WorkspaceAccess"];
export type SessionRefreshData = components["schemas"]["SessionRefreshData"];
export type SessionRefreshSuccess =
  components["schemas"]["SessionRefreshSuccess"];
export type LoginRequest = components["schemas"]["LoginRequest"];
export type FirstLoginPasswordRequest =
  components["schemas"]["FirstLoginPasswordRequest"];
export type TokenPasswordRequest =
  components["schemas"]["TokenPasswordRequest"];
export type EmailRequest = components["schemas"]["EmailRequest"];
export type AcceptInvitationRequest =
  components["schemas"]["AcceptInvitationRequest"];
export type AcceptedInvitationSuccess =
  components["schemas"]["AcceptedInvitationSuccess"];
export type AcceptedInvitationData =
  components["schemas"]["AcceptedInvitationData"];

/**
 * Authenticate with email and password.
 * On success, stores the CSRF token in memory and returns user session details.
 * The session identifier cookie is written as HttpOnly by the API Gateway.
 * POST /v1/auth/login
 */
export async function login(credentials: LoginRequest): Promise<LoginData> {
  const result = await apiClient<LoginSuccess>("/v1/auth/login", {
    method: "POST",
    body: credentials,
  });

  if (result.data.csrfToken) {
    setCsrfToken(result.data.csrfToken);
  }

  return result.data;
}

/**
 * Replace a temporary invitation password with the user's permanent password.
 * The API revokes every session, including the current browser session.
 * POST /v1/auth/password/first-login
 */
export async function changeFirstLoginPassword(
  request: FirstLoginPasswordRequest,
): Promise<void> {
  await apiClient<void>("/v1/auth/password/first-login", {
    method: "POST",
    body: request,
  });
  clearCsrfToken();
}

/**
 * Read the current authenticated user and session ID.
 * GET /v1/auth/me
 */
export async function getCurrentUser(): Promise<CurrentUserData> {
  const result = await apiClient<CurrentUserSuccess>("/v1/auth/me", {
    method: "GET",
  });
  return result.data;
}

export async function getWorkspaceAccess(): Promise<WorkspaceAccess> {
  const result = await apiClient<
    components["schemas"]["WorkspaceAccessSuccess"]
  >("/v1/auth/workspaces");
  return result.data;
}

async function recoverLogoutCSRF(): Promise<void> {
  const result =
    await apiClient<components["schemas"]["BrowserCSRFSuccess"]>(
      "/v1/auth/csrf",
    );
  setCsrfToken(result.data.csrfToken);
}

/**
 * Revoke the current active session and clear CSRF token.
 * POST /v1/auth/logout
 */
export async function logout(): Promise<void> {
  const revoke = () => apiClient<void>("/v1/auth/logout", { method: "POST" });
  try {
    if (!getCsrfToken()) {
      await recoverLogoutCSRF();
      await revoke();
      return;
    }
    try {
      await revoke();
    } catch (error) {
      // The Gateway rejected the request before revoking anything. Only this
      // exact error is safe to recover and retry once.
      if (
        !isKybernApiError(error) ||
        error.status !== 403 ||
        error.code !== "CSRF_VALIDATION_FAILED"
      )
        throw error;
      await recoverLogoutCSRF();
      await revoke();
    }
  } finally {
    clearCsrfToken();
  }
}

/**
 * Rotate the current session cookie and obtain a fresh CSRF token.
 * POST /v1/auth/refresh
 */
export async function refreshSession(): Promise<SessionRefreshData> {
  const result = await apiClient<SessionRefreshSuccess>("/v1/auth/refresh", {
    method: "POST",
  });

  if (result.data.csrfToken) {
    setCsrfToken(result.data.csrfToken);
  }

  return result.data;
}

/**
 * Create a first password credential with a one-time setup token.
 * Used by enrolled students upon successful payment.
 * POST /v1/auth/password-setup/confirm
 */
export async function confirmPasswordSetup(
  params: TokenPasswordRequest,
): Promise<void> {
  await apiClient<void>("/v1/auth/password-setup/confirm", {
    method: "POST",
    body: params,
  });
}

/**
 * Request a password reset email for an existing account.
 * POST /v1/auth/password-reset/request
 */
export async function requestPasswordReset(email: string): Promise<void> {
  await apiClient<void>("/v1/auth/password-reset/request", {
    method: "POST",
    body: { email },
  });
}

/**
 * Reset account password with a one-time reset token.
 * POST /v1/auth/password-reset/confirm
 */
export async function confirmPasswordReset(
  params: TokenPasswordRequest,
): Promise<void> {
  await apiClient<void>("/v1/auth/password-reset/confirm", {
    method: "POST",
    body: params,
  });
}

/**
 * Accept an instructor invitation token and establish initial credentials.
 * POST /v1/identity/invitations/accept
 */
export async function acceptInvitation(
  request: AcceptInvitationRequest,
): Promise<AcceptedInvitationData> {
  const result = await apiClient<AcceptedInvitationSuccess>(
    "/v1/identity/invitations/accept",
    {
      method: "POST",
      body: request,
    },
  );
  return result.data;
}

/** Non-enumerating recovery for an existing, verified passwordless account. */
export async function requestPasswordSetup(email: string): Promise<void> {
  await apiClient<void>("/v1/auth/password-setup/request", {
    method: "POST",
    body: { email },
  });
}
