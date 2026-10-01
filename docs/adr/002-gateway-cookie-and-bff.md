# ADR-002: Gateway cookies, CSRF and a narrow BFF

**Status:** accepted  
**Date:** 2026-10-01

## Decision

Frontends authenticate through the Kybern API Gateway's opaque HttpOnly session cookie and independent CSRF token. Prefer same-origin `/api` proxying. A Next.js Route Handler may be a narrow BFF/proxy only; it cannot become a competing business API or identity authority.

## Consequences

- The browser never stores bearer/session tokens in JavaScript-accessible storage.
- State-changing cookie-authenticated API calls include the documented CSRF token.
- The API makes final authorization decisions. Frontend permission UI is informative only.
- Authenticated requests and responses are not publicly cached.
- Cross-origin topology must explicitly configure cookie domain, CORS, CSP and CSRF behavior and is therefore a second choice.

## Rejected alternatives

- JWT bearer token in localStorage: vulnerable to script exfiltration and contradicts current Gateway session design.
- Next.js-auth-only identity: duplicates the Gateway's session lifecycle and splits the source of truth.

