# 0009: Cloudflare static assets and measured verification

Status: accepted · 2026-10-09

## Context

A static frontend needs no server adapter; release claims need evidence.

## Decision

Workers static assets with 404-page and trailing slashes. Check built routes using Playwright/axe, source-only packages with tsc, units, gzip and CDP measurements.

## Consequences

CI workflow is supplied; remote green status requires a pushed run. Astro 6 CSP attribute exception is added after build while retaining hashes.

See [architecture](../ARCHITECTURE.md), [content](../CONTENT.md) and [payments](../PAYMENTS.md).
