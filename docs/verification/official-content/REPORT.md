# Official-content release verification

The public site now uses the organizer Q&A: independent student-led community information, the launch History timeline, consent-gated team profiles, organizing-team Applications Opening Soon, one approved mystery teaser, and empty archive/media states until publication is authorized. The approved opening world, illustrations, cursor response and discrete story director remain in place.

[Desktop/mobile captures](index.html) show the production build. The previously requested [lightbox before/after gallery](../homepage-fixes/index.html) retains the 1858 × 993 and 390 × 844 captures and root-cause investigation.

## Final local checks

- pnpm verify passed: lint, package/Astro type checks, all 74 unit tests, the production build, publication audit, size budgets and 193 browser tests. No retries, skips or flaky results in the final browser run. The Worker bundle dry run also passed.
- Type checking: zero errors and warnings; one non-blocking async-function suggestion. The expected empty-media and upstream Rollup annotation notices are recorded as build notices.
- 34 director cases; 36 lightbox screenshot assertions across all six requested viewports; keyboard, swipe, focus restore, inert backdrop, footer motion preference and SSR adoption passed.
- All 13 production routes checked at 1440 × 900 and 390 × 844. Tested route/modal scans: zero serious/critical axe violations, zero console/page errors and zero duplicate IDs.
- Five admin browser cases cover uploader/reviewer controls. Server unit tests use SQLite and signed JWT/HMAC fixtures for role boundaries, consent gates, atomic capacity/pricing, duplicate requests, ambiguous order recovery, webhook replay and durable delivery.
- 70,560 rig transforms: worst normalized error 0.06631728648, below the unchanged 1.07 limit.
- CLS maximum 0.017295 across 30 fixture page/state observations; limit 0.02.
- Local Wrangler D1 migrations and static/API smoke checks passed. Final Worker dry run: 86.86 KiB raw / 19.82 KiB gzip. No public deployment or remote CI execution is claimed.

The earlier browser run was interrupted by Windows worker termination and was superseded by the complete run recorded here. Behavior and pixel thresholds were not relaxed. Native footer return and the next deliberate gesture are asserted separately; the existing inertia case remains intact.

## Visual regression

| Comparison | Desktop maximum | Mobile maximum | Limit |
| --- | ---: | ---: | ---: |
| Approved held stops (13 per mode) | 0.0659% | 0.2664% | 0.3% |
| Original prototype held stops (13 per mode) | 0.3270% | 1.1921% | 1.3% |
| Prototype transition frames (60 per mode) | 0.3262% | 1.2529% | 1.3% |

Art/director parity uses the isolated legacy-content fixture build so it compares identical copy and illustrations with immutable approved references. Production deliberately replaces the old event placeholders with the newly approved confidential-event teaser. No approved baseline was regenerated.

## Browser JavaScript

| Route | Gzip bytes | Budget bytes |
| --- | ---: | ---: |
| Homepage | 85011 | 129000 |
| Ordinary content/event page | 2435 | 4000 |
| Media gallery | 5304 | 6000 |
| Payment status | 22722 | 29000 |
| Registration island and hydration shell | 26735 | 29000 |

The reviewed-media feed adds a small module; its gallery script budget is 5 KB and total route budget 6 KB. Registration is withheld before reveal; its emitted production island is measured with the identical status hydration/bootstrap shell. Exact transitive assets are in size.json.

## Transition measurement

Measured 2026-10-11T06:30:51.499Z, Chromium 156.0.8078.4, 1440 × 900, CDP 3× CPU throttle. Renderer: ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver-5.0.0). Ambient life off; fonts ready; one run per transition; first two rAF intervals excluded; no concurrent browser tests. These are presentation intervals, not measured main-thread work or physical-laptop guarantees. The production Events stop has one approved teaser while the prototype has three cards, so the event transition is a page-level comparison rather than an isolated engine benchmark.

| Transition | Prototype p50 / p90 ms | Production p50 / p90 ms | Production samples |
| --- | ---: | ---: | ---: |
| 0 → 1 | 33.3 / 50.0 | 33.3 / 33.4 | 99 |
| 3 → 4 | 33.3 / 50.0 | 33.4 / 50.0 | 68 |
| 7 → 8 | 66.7 / 100.1 | 66.7 / 83.4 | 50 |
| 11 → 12 | 50.0 / 66.7 | 49.9 / 50.1 | 76 |

**The p50 ≤20 ms / p90 ≤33 ms target is not met on this host.** Physical-GPU measurements and compositor profiling remain necessary; passing behavior tests do not establish smooth laptop performance. See PERFORMANCE.md for historical figures and their different methods.

## Account-connected launch work

Cloudflare is not authenticated in this workspace. Configure the domain, D1/R2 bindings, Access identities and Digharsh’s reviewer account. Supply Razorpay test credentials/webhook secret, Turnstile, the eligible roster/invitations, a verified email sender and optional signed Apps Script receiver. Confirm the media consent policy, registration/privacy wording, official contacts and explicit reveal authorization. Confirmed event details and fees are already stored in the ignored private configuration; no dates automatically publish them.

Run the real Access/upload and Razorpay test-mode checkout/webhook/email/Sheet acceptance checks before enabling live payments. The entry ticket/check-in format is still undecided, so no live QR ticket is invented. See [OPERATIONS.md](../../OPERATIONS.md), [CONFIGURATION.md](../../CONFIGURATION.md) and [PAYMENTS.md](../../PAYMENTS.md).
