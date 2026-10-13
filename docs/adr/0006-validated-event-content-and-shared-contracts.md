# 0006: Validated event content and shared contracts

Status: accepted · 2026-10-09

## Context

No guessed event fees/dates or copied details from another event are allowed.

## Decision

Valibot is the shared contract; a Zod bridge validates Astro glob/file collections. Unlisted test fixtures require RUBARU_FIXTURES=1.

## Consequences

Build errors catch bad content. Real event fees remain null; no inferred ISO dates or fake calendar links.

See [architecture](../ARCHITECTURE.md), [content](../CONTENT.md) and [payments](../PAYMENTS.md).
