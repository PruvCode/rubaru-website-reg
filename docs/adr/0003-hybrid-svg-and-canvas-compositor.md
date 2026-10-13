# 0003: Hybrid SVG and canvas compositor

Status: accepted · 2026-10-09

## Context

Characters and frequent SVG mutation previously caused style/paint/layerization work.

## Decision

Retain static SVG runs, live CanvasPuppet planes, detached scene model and the shared ticker/governor.

## Consequences

Exact art and paint order remain; hardware-dependent performance is measured, not promised.

See [architecture](../ARCHITECTURE.md), [content](../CONTENT.md) and [payments](../PAYMENTS.md).
