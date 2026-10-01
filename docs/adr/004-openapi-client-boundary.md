# ADR-004: Generate API types from the OpenAPI contract

**Status:** accepted  
**Date:** 2026-10-01

## Decision

Generate TypeScript schema/types from `kybern-api/api/openapi.yaml` with `openapi-typescript`. Wrap generated types in a small handwritten client responsible for transport mechanics and error normalization. Feature code calls typed endpoint wrappers, not raw `fetch` scattered through components.

## Consequences

- API changes show up as generated diffs and type errors before UI regressions.
- The transport can consistently include Gateway credentials, CSRF and request correlation.
- Runtime data is still untrusted; forms and error envelopes require defensive parsing.
- Generated output is not edited manually.

## Rejected alternatives

- Handwritten duplicate types: drift and misleading frontend assumptions.
- A large generated client used directly in every component: transport/security behavior becomes inconsistent and hard to test.

