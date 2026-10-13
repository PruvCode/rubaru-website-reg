# 0005: Self-hosted brand fonts and generated tokens

Status: accepted · 2026-10-09

## Context

Brand typography/layout must remain deterministic and offline-capable.

## Decision

Retain Instrument Sans/Serif WOFF2 and metric-matched fallback faces; generate tokens before dev/build.

## Consequences

No fonts service. Rupee falls back to a font that contains the glyph.

See [architecture](../ARCHITECTURE.md), [content](../CONTENT.md) and [payments](../PAYMENTS.md).
