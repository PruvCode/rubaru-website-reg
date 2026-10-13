# 0000: Approved design and immutable engine

Status: accepted · 2026-10-09

## Context

The supplied prototype is approved and the TypeScript port is already verified.

## Decision

Reuse the source engine without behaviour changes. Use $q/$qa/$l and hook attributes for future animated elements.

## Consequences

Changes require a reproducing test, parity and director reruns. Content corrections do not alter choreography.

See [architecture](../ARCHITECTURE.md), [content](../CONTENT.md) and [payments](../PAYMENTS.md).

The no-JavaScript dual-shell regression test proved duplicate top/world IDs before adoption. The shell serializer now namespaces those IDs by mode, with one page-level top anchor. This is the sole stage-source correction; timelines, gestures, rigs and art are unchanged. Full director and pixel parity are rerun after the correction.
