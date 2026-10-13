# 0007: Server-authoritative orders and payment verification

Status: accepted · 2026-10-09

## Context

Payment amount and fulfilment cannot trust the browser.

## Decision

POST registration includes only slug/person/answers/consent. The server returns orders; verification uses the stored order and authenticated raw-body webhooks.

## Consequences

Mock is explicitly labelled and browser-local. Live backend and Razorpay account QA remain separate work.

See [architecture](../ARCHITECTURE.md), [content](../CONTENT.md) and [payments](../PAYMENTS.md).
