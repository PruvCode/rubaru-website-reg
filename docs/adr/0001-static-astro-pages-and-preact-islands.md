# 0001: Static Astro pages and Preact islands

Status: accepted · 2026-10-09

## Context

The site is content plus one story and two form/status surfaces.

## Decision

Astro 6.3.7 prerenders HTML. Preact hydrates only register/status; no ClientRouter.

## Consequences

Low page JS and native navigation; payments require a later same-origin API.

See [architecture](../ARCHITECTURE.md), [content](../CONTENT.md) and [payments](../PAYMENTS.md).
