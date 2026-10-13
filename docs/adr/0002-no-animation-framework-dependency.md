# 0002: No animation framework dependency

Status: accepted · 2026-10-09

## Context

SVG pipeline cost dominated the prototype profile.

## Decision

Ship no GSAP/Lottie/Rive/Pixi/UI framework. Preserve procedural art and timing.

## Consequences

No new animation runtime or re-authoring; performance comes from the existing compositor.

See [architecture](../ARCHITECTURE.md), [content](../CONTENT.md) and [payments](../PAYMENTS.md).
