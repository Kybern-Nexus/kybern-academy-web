# Kybern V2 Frontend Agent Rules

This repository follows the **Kybern V2 Frontend Playbook**. All AI coding agents and contributors must observe these core engineering rules:

1. **Read docs and contracts first:**
   - Read `docs/product-routes.md`, `docs/adr/`, and the authoritative API contract in `../kybern-api/api/openapi.yaml`.
2. **Authoritative API Types:**
   - Always use generated API types from `src/lib/api/schema.ts`. Do not manually duplicate schemas or API models.
   - Run `pnpm generate:api` when the contract updates.
3. **Gateway Security & Session Boundary:**
   - Authentication is via opaque HttpOnly Gateway session cookies with `credentials: 'include'`.
   - Never store bearer tokens, JWTs, or session secrets in `localStorage`, `sessionStorage`, or client state.
   - Hold CSRF tokens only in memory; include `X-CSRF-Token` on state-changing authenticated requests.
4. **Server Components Default:**
   - Keep Server Components the default. Add `"use client"` at the smallest possible leaf component.
5. **Tokens & Design System:**
   - Consume semantic tokens (`--color-surface-canvas`, `--color-action-primary`, etc.) via Tailwind utilities (`bg-surface-canvas`, `text-action-primary`).
   - Do not hardcode raw hex values in components.
6. **Every State is Designed:**
   - Implement loading, empty, permission-denied, retryable error, success, and destructive confirmation states.
7. **Accessibility & Responsive Behavior:**
   - Accessible keyboard navigation, visible focus indicators (`ring-focus-ring`), semantic HTML, touch targets, and ARIA relationships are definition-of-done requirements.
8. **Sensitive Data Protection:**
   - Never place credentials, reset tokens, personal applicant answers, or raw error envelopes in client logs, analytics, or fixtures.
9. **Quality Gates:**
   - Run typecheck, lint, unit tests, and production build before submitting changes.
10. **Stop Conditions:**
    - Stop and ask when an API contract is absent, a permission rule is ambiguous, or a destructive flow lacks confirmed UX.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
