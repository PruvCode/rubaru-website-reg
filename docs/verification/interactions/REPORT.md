# RUBARU integrated website verification

Completed 2026-10-10T05:56:36.338Z; source commit d4d47c441f692d105975e87838a25e93f6d5791a. The complete pnpm verify run passed locally with no retries: 44 unit tests and 143 browser tests. Source changes retain the original repository history and handoff attribution. No remote CI run, public deployment or real gateway transaction is claimed.

[Six desktop/mobile review captures](index.html) show the actual homepage, mobile menu, event cards and Freshers page at 1440×900 and 390×844. They use real routes; no invented event prices, attendees, social URLs or event photos appear in this gallery. See [summary.json](summary.json) and [browser-tests.json](browser-tests.json) for compact raw results.

## Implemented

- Cursor feedback: four decorative brand pixels beside interactive surfaces, restrained card tilt and button movement, static-character gaze and depth in held homepage scenery. Native cursor, original rig/camera transforms and approved illustrations remain intact.
- Shared native mobile navigation: keyboard focus containment, Escape, restored focus and all existing chapter aliases. Cross-page About/Community/Join links resolve to the original director anchors before mounting. Real event/register/gallery navigation and browser Back preserve held chapters.
- Transparent memories/Steps wrappers no longer intercept the archive and gallery CTA. Their interactive cards and state-controlled panels keep their original input ownership.
- Homepage community controls now give a coming-soon response and a working Explore events link while verified social URLs are absent. There is no invented join or notification signup.
- Pause motion persists across homepage, static pages and every payment state. OS reduced motion takes precedence; touch has native controls and no synthetic cursor. Visual pause does not stop payment status polling.

All changes are in the app adapter/components/styles and integration tests. No packages/stage, packages/art or packages/ui behavior was changed in this integration. The previously approved two 2900 ms transitions are unchanged: Connect → Explore uses Quad 1100 ms + Fest 1800 ms, and Explore → Events uses Fest 2900 ms. Their progress and eases remain identical.

## Verified

- Formatting/lint, all package checks, Astro diagnostics for 41 files (zero errors/warnings/hints), 44 Vitest tests across five suites, static production build, size checks and 143 Playwright tests passed. The empty real-media collection and upstream Rollup comment annotations emit known build notices.
- All 34 director cases passed: one gesture advances one stop; transition input is discarded; carousel, lightbox, menus and community dialogs do not move the story.
- All 21 new interaction scenarios passed: actual pointer movement/clicks, preserved engine transforms, transition resets, focus, OS/stored pause, touch, native menu destinations, cross-route chapter links, media/register navigation and browser Back.
- All 14 production routes passed at desktop/mobile widths with zero serious/critical axe findings, console/page errors or duplicate IDs. Static pages have no horizontal overflow. The opening world is visible without JavaScript and the client adopts its server-rendered shell.
- Mock registration/payment flows cover free, paid confirmation, failure, dismissal, timeout, retry on the same registration, attendee Edit, refresh/resume and final status polling. Real events retain null fees and disabled registration. Live Razorpay behavior is unit-tested with SDK stubs; server reconciliation is specified in [PAYMENTS.md](../../PAYMENTS.md).
- Layout shift: max 0.016257 across 30 page/state cases, within 0.02. [Raw session-window observations](cls.json) include fonts/hydration; recent-input shifts are excluded by the CLS definition.

## Approved appearance

No approved baseline was regenerated from this implementation. Held-stop regression against approved commit 8296e48 uses the existing 0.3% limit: desktop max 0.0461%, mobile max 0.1701% over 13 stops each. Optional pointer feedback is neutral during deterministic comparisons (ambient disabled), CSS animation is frozen and only Pause motion is hidden, using the established harness.

Original-prototype checks retain the user's 1.3% limit and separate baseline: desktop/mobile stops 0.3127% / 1.1393%; desktop/mobile transition frames 0.3197% / 1.2155% (60 frames each). Event art matches within 0.3%; title width and vertical position differ by under 1 px. The previously approved reference duration adjustments remain limited to transitions 5 and 6. These are pixel checks of held/choreographed frames, not a claim that pointer-displaced frames are pixel-identical.

## JavaScript budgets

Decimal KB, including transitive assets and executable inline bootstraps; application/json, CSS, fonts and HTML excluded. No animation library or new browser dependency was added. The gallery module's extra files remain below 4 KB. Test image/video assets and fixture routes are excluded from production.

| Route | Gzip bytes | Gzip KB | Limit KB |
| --- | ---: | ---: | ---: |
| / | 82082 | 82.08 | 129 |
| /events/ | 2314 | 2.31 | 5 |
| /events/freshers-party/ | 2314 | 2.31 | 5 |
| /events/garba-night/ | 2314 | 2.31 | 5 |
| /events/next/ | 2314 | 2.31 | 5 |
| /events/jamming-session/ | 4093 | 4.09 | 5 |
| /events/esports/ | 4093 | 4.09 | 5 |
| /events/archive/ | 2314 | 2.31 | 5 |
| /media/ | 4093 | 4.09 | 5 |
| /events/freshers-party/register/ | 29438 | 29.44 | 30 |
| /events/garba-night/register/ | 29438 | 29.44 | 30 |
| /payment/status/ | 25411 | 25.41 | 30 |

## Measured cursor cost

One native 120-pointer-event sweep on /events/ per case at CDP 3× CPU throttle. The disabled case suppresses the pointer adapter at capture phase; existing CSS hover still runs. Production Chromium on this Windows/software-rendering host, fonts loaded, 350 ms settling after the sweep. This measures aggregate CDP script/style/layout/task work, not transition FPS or physical-laptop smoothness.

| Implementation | Script ms | Style ms | Layout ms | Task ms |
| --- | ---: | ---: | ---: | ---: |
| Initial inherited-variable adapter | 110.9 | 9317.3 | 97.1 | 12935.3 |
| Final cached direct-property adapter | 75.6 | 572.9 | 61.4 | 1786.8 |
| Final adapter disabled | 3.5 | 69.2 | 14.5 | 484.5 |

The initial inherited variables invalidated SVG subtree style on each update. The final adapter caches affected elements, writes only non-inherited individual translate/rotate properties, updates marker attributes only on entry and coalesces pointer input into one scheduled callback per frame. There is no added perpetual animation loop. Observed style work fell about 94%; baselines differ between runs, so this one-sample comparison is not a controlled hardware benchmark. Raw [before](cursor-performance-before.json) and [after](cursor-performance.json) include both disabled cases.

The prior 3× throttled software-rendering transition target p50 ≤20 ms / p90 ≤33 ms remains unmet; see [PERFORMANCE.md](../../PERFORMANCE.md). No hardware FPS claim is made. Physical GPU/laptop profiling remains necessary.

## Launch dependencies and commands

Organisers still need to confirm real fees, dates/deadlines, contacts, official social URLs and actual media/permissions. A live launch also requires the documented backend, real hostname, Razorpay test/live credentials and webhook QA, plus a Cloudflare account. A fresh wrangler whoami check on 2026-10-10 reports no authenticated account. [CONTENT.md](../../CONTENT.md) lists every unknown. The frontend is functional in explicitly labelled mock mode; it does not process real payments without that backend.

From the repository with Node 24 and pnpm 10.28.0:

    pnpm install --frozen-lockfile
    pnpm exec playwright install chromium
    pnpm verify
    pnpm dev

Local built production preview: http://127.0.0.1:4321/. The independent mock fixtures use pnpm build:fixtures, then node scripts/serve.mjs --test; open http://127.0.0.1:4322/events/test-paid/register/.

Before deploying, set the real PUBLIC_SITE_URL in apps/web/.env and keep RUBARU_FIXTURES=0. Use labelled mock mode until the live API is ready:

    pnpm --filter @rubaru/web exec wrangler login
    pnpm deploy
