# Kybern V2 API Contract Integration

## Authoritative Contract

- **Source File:** `../kybern-api/api/openapi.yaml`
- **Generated Types:** `src/lib/api/schema.ts`
- **Generator Command:** `pnpm generate:api`
- **CI Contract Verification:** `pnpm generate:api:check`

## Gateway Communication Rules

1. **Session Management:**
   - The Kybern API Gateway manages session cookies with `HttpOnly`, `SameSite=Lax`, and `Secure`.
   - All requests send `credentials: 'include'`.
   - Never inspect or attempt to read the session cookie in client JavaScript.

2. **CSRF Protection:**
   - The Gateway issues a CSRF token upon authentication / session initialization.
   - The CSRF token is retained in-memory via `src/lib/auth/csrf.ts` and attached to mutating HTTP requests (`POST`, `PUT`, `PATCH`, `DELETE`) as `X-CSRF-Token`.

3. **Standard Response Envelopes:**
   - All JSON endpoints adhere to standard Kybern envelopes:
     - Success: `{ "data": ... }`
     - Error: `{ "error": { "code": string, "message": string, "details"?: Record<string, unknown>, "request_id"?: string } }`
   - Parsed defensively via `src/lib/errors.ts`.

4. **Distributed Request Correlation:**
   - Client requests attach an `X-Request-ID` or W3C `traceparent` for correlation, which is mapped into log events and Sentry error reports.
