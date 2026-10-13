# Local verification

> **This edition:** registration uses Google Forms, Apps Script and offline payment confirmation ([REGISTRATION.md](REGISTRATION.md)). Sections below about the Cloudflare Worker, D1, Razorpay or online checkout describe the original `PruvCode/Rubaru-website` repository and do not apply here.

Completed 2026-10-09T18:14:21.666Z. The complete pnpm verify command passed locally with no retries. GitHub Actions is configured but has not run remotely; this repository has no remote.

- TypeScript checks for every package and Astro: zero errors/warnings/hints.
- Biome and Astro formatting: passed.
- Vitest: 36 tests across four suites. Matrix parity covers 70,560 transforms; worst normalized error 0.0663173.
- Playwright: 81 tests passed, including all 34 director cases in the inherited harness (the request described 33).
- All 14 production routes at 1440×900 and 390×844: zero serious/critical axe findings, zero console/page errors, no horizontal overflow.
- Opening world before JavaScript, zero duplicate IDs in both unhydrated shells, shell adoption, unique IDs across all 13 live story stops, pause, reduced motion, keyboard, navigation and carousel/lightbox isolation passed. Short-fade duration uses a controlled browser clock; real host performance is reported separately.
- Seven registration/payment browser tests cover free, unannounced fees, paid, failed, dismissed, timeout and status polling. Razorpay SDK behavior is unit-tested with stubs; no real gateway transaction is claimed.

| Pixel checks | Comparisons | Maximum differing pixels | Limit |
|---|---:|---:|---:|
| Desktop stops | 13 | 0.2667% | 1.3% |
| Mobile stops | 13 | 0.9691% | 1.3% |
| Desktop transition frames | 60 | 0.2736% | 1.3% |
| Mobile transition frames | 60 | 1.0433% | 1.3% |

Event artwork matches within 0.3%, and title width/vertical position differ by less than 1 px at both viewports. Pixel comparison method and quality selection are documented in [PERFORMANCE.md](PERFORMANCE.md). The inherited stricter 0.3% stop threshold is not met at every mobile stop; the user's 1.3% threshold passes.

Cloudflare Workers local runtime verified home/detail 200, missing and test-only routes 404, unslashed detail 307 to the trailing slash, and cache/CSP headers. No public deployment was made: Wrangler reports no authenticated account.

Raw compact evidence is committed in [verification/summary.json](verification/summary.json) and companion pixel/performance files. Generated full reports/traces stay ignored under test-results.

JavaScript budgets pass. **The requested frame-time targets do not pass on this 3× CPU-throttled software-rendering host.** See [PERFORMANCE.md](PERFORMANCE.md). Physical GPU validation/profiling, organiser confirmations, a live backend and real Razorpay/Cloudflare credentials remain release dependencies.

## 2026-10-10 follow-up

The final follow-up pnpm verify run passed: 44 unit and 122 browser tests, including 34 director cases, approved held-stop regression ≤0.3%, archive/media/character payment screens, keyboard/reduced motion, mock retry/resume/Edit and refresh recovery. Size and CLS budgets pass. See [the full follow-up report and screenshots](verification/followup/REPORT.md) for exact values, changed timings and the unchanged original-prototype/performance limitations. No remote CI, real gateway test or public deployment is claimed.


## Integrated cursor and navigation (2026-10-10)

The complete pnpm verify run passed locally: 44 unit tests and 143 browser tests, including 34 director and 21 new integration cases. All 14 production routes passed desktop/mobile serious/critical axe, console and ID checks; approved held-stop regression max 0.0461% / 0.1701% (limit 0.3%). Original-prototype/frame checks retain their 1.3% limit. CLS max 0.016257 across 30 cases and all gzip budgets pass. [Report, raw evidence and six screenshots](verification/interactions/REPORT.md). No remote CI, public deploy or live gateway transaction was run.
