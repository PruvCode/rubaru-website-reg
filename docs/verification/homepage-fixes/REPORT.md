# Homepage motion and lightbox fixes

Scope: remove the floating stage motion control, add the shared footer preference, fix the Memories and media dialogs, and hide the homepage Freshers placeholder count. Original story timings, input director, art, event information and payment behavior remain intact.

[Before/after gallery](index.html) contains the requested full-resolution captures at 1858 × 993 and 390 × 844. The original captures were saved before any source edit. After captures use the final static production build. Ambient motion is stopped for a stable comparison.

## Causes and changes

The old homepage dialog copied the renderer's split SVG runs into a block flow. Freshers had two SVGs, each with the full 520 × 650 viewBox: the original background/characters and the separate confetti run. The CSS stacked them, producing a 1350.47 px media box on desktop, while max-height constrained only the outer figure. The caption started at y=1425.98, outside the viewport. The second run painted on the light media background and escaped the figure because its overflow was visible. The fix stores the original single SVG before the renderer splits it, then fills a clipped aspect-ratio frame with xMidYMid slice. It does not change the renderer or the story.

The original lightbox was an absolute child of the sticky stage, z-index 90; the navbar was a sibling at z-index 100. Both dialogs now use showModal() and the native top layer, making the rest of the document inert and covering the navigation. Their full viewport host uses a plain dim backdrop without backdrop-filter. Card width is derived from the viewport height minus both gutters and a reserved 112 px caption/control area, capped at 92vw and 1100 px, with a final horizontal gutter constraint. All three controls are 44 × 44 px and sit below the art.

The horizontal-line investigation is recorded in [hairline-ab.json](hairline-ab.json) and the three original-build variant captures in before/. Detected desktop outliers at y=20,21,77 persisted with both blur disabled and world artwork hidden: they are the undimmed navbar edges. Native modality fixes that layering cause. The reported separate seams exactly at the card edges were not reproduced in headless Chromium on this software-rendered machine. The former stage-contained blurred compositing layer is removed; no rule-line artwork was deleted and no edge-covering strips were added. [Before/after pixel analysis](hairline-analysis.json) finds no full-width horizontal outliers in either after capture.

The grey vertical shape is an intentional lamp post, present at the same location in the [approved original prototype](before/prototype-memories-1858.png). It stays in the artwork. The Freshers Memories card's 34 PHOTOS placeholder is removed from visible text and its accessible label; caption space is preserved to avoid changing the card layout. The lightbox fraction is the position among four existing illustrations, not a claimed photo total.

The footer text control uses Reduce motion / Motion on and the existing rubaru:motion storage key and html[data-motion]. On the homepage it calls the preserved motion API immediately. OS reduced motion remains authoritative. The OS change handler now also retains a stored user pause. Existing payment-screen controls and payment state behavior remain unchanged and synchronize with the footer.

## Screenshot measurements

| Viewport | Before media height | Before caption top | After card bounds (x, y, width, height) | After caption bottom |
| --- | ---: | ---: | --- | ---: |
| 1858 × 993 | 1350.47 | 1425.98 | 595.80, 24.00, 666.39, 944.98 | 968.98 |
| 390 × 844 | 838.47 | 903.55 | 16.00, 142.25, 358.00, 559.50 | 701.75 |

Raw DOM geometry is saved in before/metrics-*.json and after/metrics-*.json. The after dialog has one SVG, overflow: clip, and a visible caption. Both production captures recorded zero console/page errors.

## Regression coverage

The new suite checks all four Memories illustrations and both gallery fixtures at 1858 × 993, 1440 × 900, 1366 × 768, 1280 × 720, 390 × 844 and 844 × 390: 36 card screenshot assertions. Gallery fixtures are explicitly labelled test images; production still contains no invented event photographs. Geometry assertions enforce gutters and visible captions; pixel comparisons hide only the media and assert that no changed art pixels escape the rounded frame, allowing a one-pixel antialias fringe. The entire backdrop is scanned for one-pixel horizontal outliers outside the card shadow, with channel deviations above 2 across more than 80% of sampled width rejected. Native modality, inert background focus, navbar coverage, 44 px targets, keyboard navigation, Escape, swipe, focus restore, motion storage/OS behavior, axe and console errors are covered.

Existing approved homepage references are preserved. Their held-stop and transition-frame comparisons remain separate from the new lightbox references. 

## Final verification

The final pnpm verify run passed locally with no retries: lint, all package/Astro type checks (41 Astro files; zero errors/warnings/hints), 44 unit tests, production build, size budgets and all 158 browser tests. All 34 director cases and the 15 new motion/lightbox tests pass. All 36 lightbox screenshot assertions pass with exact gutters, clipped art, visible captions, no full-width one-pixel outliers, inert background and working controls. Route and modal axe checks found zero serious/critical violations, and recorded zero console/page errors. Opening-world SSR adoption and all keyboard/reduced-motion checks remain green.

| Pixel comparison | Desktop max | Mobile max | Unchanged limit |
| --- | ---: | ---: | ---: |
| Approved held stops (13 per mode) | 0.0659% | 0.2664% | 0.3% |
| Original prototype held stops (13 per mode) | 0.3270% | 1.1921% | 1.3% |
| Original prototype transition frames (60 per mode) | 0.3392% | 1.2529% | 1.3% |

No approved homepage baseline was regenerated. The requested placeholder-count removal is the only intentional artwork-caption difference. See summary.json, browser-tests.json, approved-*.json, parity-*.json and frames-*.json for raw results.

The homepage ships 82,357 gzip bytes (82.357 decimal KB; 80.427 KiB), under its 129 KB budget. Static routes and the media module remain within existing budgets; size.json records all routes. Known empty-production-media and upstream Rollup annotation notices remain build notices, not runtime errors. No new dependency was added. No public deployment or remote CI run is claimed.
