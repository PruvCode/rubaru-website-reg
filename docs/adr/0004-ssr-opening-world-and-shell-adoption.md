# 0004: SSR opening world and shell adoption

Status: accepted · 2026-10-09

## Context

Opening content must appear before engine code loads.

## Decision

Server-render both homeShell modes with the opening scene and FIT_SCRIPT. A module script adopts the active shell and characters fade in.

## Consequences

No custom element. Alternate shell is removed on mount. Deep links avoid opening-world flash.

See [architecture](../ARCHITECTURE.md), [content](../CONTENT.md) and [payments](../PAYMENTS.md).
