# ADR 0010: Explicit publication, private media and server payment authority

Status: Accepted for implementation; external services disabled until configured.
Date: 2026-10-11
Deciders: Organizing team’s official Q&A; user selected Razorpay first.

## Context

The approved animation must remain intact while old placeholder event information is replaced. The upcoming event is confidential until an explicit reveal. Team uploads require Digharsh’s approval and recorded consent. Payments should confirm automatically and the organizing team wants a Google Sheet workflow.

## Decision

Keep Astro static pages and the existing director. Separate public site.json and public content projections from ignored private event planning, private R2 event configuration and Worker credential secrets. Manual publication gates control reveal, registration and completion; calendar dates never publish data. Use a same-origin Cloudflare Worker, D1 for registrations/media state and a private R2 bucket. Verify Access JWTs and restrict approval/publishing to the configured reviewer identity. Use Razorpay Orders and captured-payment verification. Apps Script receives signed durable-outbox updates and mirrors D1 into a private Sheet.

## Alternatives and tradeoffs

Apps Script as the only registration/payment database would reduce hosting components but would make seat/pricing transactions and webhook header verification harder to enforce. Direct UPI requires manual bank verification; the user chose automatic Razorpay. D1 adds schema/migration operations but preserves uniqueness and atomic capacity/pricing. Static pages preserve current performance; only gallery/admin/registration interactions need small scripts. A private R2 bucket adds a serving route, allowing withdrawal and preventing pending-media access.

## Consequences and actions

No new animation/UI framework or payment SDK dependency is needed. Actual private planning stays uncommitted. Configure Cloudflare, Access, Razorpay, Turnstile, Apps Script and a verified email sender. Confirm consent, eligibility, ticketing and operational policies. Complete a real Razorpay test-mode payment and signed webhook test before live activation. Ambiguous gateway orders and stale email-delivery attempts require operator reconciliation; they are never blindly recreated.


A full attendee roster exceeds Cloudflare’s 5 KB per-variable limit. EVENT_CONFIG_KEY therefore selects a validated private R2 object (maximum 256 KiB); inline EVENT_CONFIG remains for small local fixtures. Reads are uncached so changed reveal gates take effect immediately. Payment verification and private registration status remain independent of configuration-object availability.
