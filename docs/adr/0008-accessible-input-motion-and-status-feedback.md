# 0008: Accessible input motion and status feedback

Status: accepted · 2026-10-09

## Context

One gesture must yield one completed moment, with keyboard/reduced-motion support.

## Decision

Preserve director isolation, Pause motion, live announcements and focus restoration. Form errors associate labels and focus the first error.

## Consequences

No queueing or scrubbing. Small motion controls are an intentional accessibility addition to prototype parity masks.

See [architecture](../ARCHITECTURE.md), [content](../CONTENT.md) and [payments](../PAYMENTS.md).
