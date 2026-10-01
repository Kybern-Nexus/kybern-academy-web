# ADR-001: Independently deployable Next.js applications

**Status:** accepted  
**Date:** 2026-10-01

## Decision

Use a separate Next.js App Router repository and deployment for each Kybern product surface: public web, Academy and future staff tooling. Share versioned `@kybern/ui` and `@kybern/api-client` packages, not application routes or state.

## Context

Kybern Academy, consulting/public content and workforce operations have different users, permissions, release cadence and failure domains. The API remains one Gateway entrypoint with domain modules behind it.

## Consequences

- Each app is free to deploy and evolve independently.
- Shared packages require semantic versioning, release notes and ownership.
- A new package is justified only after at least two real consumers; avoid premature workspace complexity.
- CMP is excluded. Its future frontend does not share Kybern platform authorization merely because both are operated by Kybern staff.

## Rejected alternatives

- One monolithic dashboard: creates unrelated coupling and excessive privilege/UI complexity.
- Fully isolated copy-paste apps: creates drift in accessibility, security and brand behavior.

