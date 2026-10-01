# ADR-003: Token-first shared design system

**Status:** accepted  
**Date:** 2026-10-01

## Decision

Implement Kybern visual language as CSS custom-property design tokens, then expose accessible primitives and patterns through `@kybern/ui`. Use Tailwind utilities to consume semantic tokens. Existing midnight/slate/gold styling is the baseline, not a license to hard-code values in product components.

## Consequences

- Light, dark and future brand variants are manageable without component rewrites.
- Shared primitives have one accessibility contract and visual regression surface.
- Product applications can compose patterns without editing primitive internals.
- Logo, imagery and content remain product/brand assets, not generic component props.

## Rejected alternatives

- Copying an ungoverned component library into each repo: rapid initial progress but inaccessible drift.
- Raw Tailwind palette use everywhere: makes theming and brand governance costly.

