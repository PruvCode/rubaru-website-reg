# Performance and verification

Measured 2026-10-09T16:13:04.952Z. Run pnpm build then pnpm perf. Raw reproducible results are committed in [verification/performance.json](verification/performance.json); new runs write perf-results/latest.json.

## Current 3× CPU measurement

Chromium 156.0.8078.4, Windows, 1440×900, CDP Emulation.setCPUThrottlingRate=3. Renderer: ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver-5.0.0). This is software rendering, not a physical low-end laptop or a hardware-GPU validation. Ambient motion is off. Fonts are loaded before sampling. Each transition has one run; requestAnimationFrame presentation intervals while TRANSITIONING are sampled, first two samples excluded. Percentiles use the sorted observed intervals. No parallel browser tests ran. Main-thread work is not inferred from these presentation intervals.

| Transition (zero-based stops) | Prototype p50 / p90 ms | Production p50 / p90 ms | Production samples | Samples >33 ms |
|---|---:|---:|---:|---:|
| 0 → 1 | 83.3 / 100.0 | 49.9 / 66.6 | 67 | 65 |
| 3 → 4 | 33.4 / 50.1 | 50.0 / 66.7 | 53 | 53 |
| 7 → 8 | 66.7 / 133.4 | 100.0 / 150.0 | 30 | 30 |
| 11 → 12 | 50.0 / 66.7 | 50.1 / 83.2 | 56 | 56 |

**The architectural target of p50 ≤20 ms / p90 ≤33 ms is not met on this software-rendered, 3× throttled host.** The opening transition improves; other sampled transitions regress versus the prototype. Do not describe these results as uniformly faster, 60 fps, or proof of smooth motion on every laptop. Physical GPU/laptop measurements and further compositor profiling remain necessary before making that performance claim. Animation behavior/choreography is unchanged. The sole stage-source correction namespaces SSR wrapper IDs; director/pixel checks are rerun after that correction. pnpm verify enforces JavaScript size budgets and behavior/visual/accessibility correctness; it does not disguise this frame-time miss with a passing timing assertion.

## Prior handoff figures (different method)

HANDOFF.md reports main-thread work at 4× CPU throttle, software rendering: events → belong approximately 100 →54–65 ms/frame; quad 57 →47–53; from stop 7, 91 →78–90. Idle busy time ms/s: stop 3, 792 →502; stop 8, 892 →616–634; stop 9, 641 →615. These are inherited historical measurements, not re-measurements of this Astro app, and cannot be compared directly with the rAF intervals above.

## JavaScript budgets — prior release

Per-route totals count transitive JS assets and executable inline bootstraps, gzip each file, and exclude application/json content. Conservative route sums include dynamic payment code; no Razorpay network script loads before Pay. Limits are decimal KB; measurements below are KiB.

| Route | Gzip KiB | Limit KB |
|---|---:|---:|
| / | 77.36 | 129 |
| Event detail | 0.26 | 4 |
| Registration | 22.40 | 29 |
| Payment status | 20.15 | 29 |

Run pnpm size for exact bytes and perf-results/size.json. Styles/fonts/HTML are excluded from these JS budgets.

## Visual test method

Prototype screenshots are generated solely from immutable reference/preview files. Both sides load the same brand fonts; CSS animation is frozen, ambient life disabled, and the removed floating motion control contributes no pixels. The production query ?quality=high selects the engine's existing high-quality tier for a like-for-like visual comparison; ordinary browsing retains automatic quality selection. Pixel difference is RGB-weighted luminance >24/255, matching the Python harness. The user's requested maximum is 1.3% per stop (the inherited handoff's stricter 0.3% is not met at every mobile stop on this host). 60 frames per mode sample 10/30/50/70/90% of all 12 transitions. Event illustration comparisons freeze CSS animations on both sides.

Director input replay preserves the recorded gesture cadence. Native CDP wheel samples are sent every 16 ms and their acknowledgements awaited together; waiting for each acknowledgement would stretch a flick into many gestures on a loaded host. Reduced-motion duration is measured inside the browser from the actual key event to IDLE with a paused, controlled Playwright clock; the 1100 ms timeline bound is unchanged. This verifies short fades, not host rendering speed; real CPU/GPU presentation timings are reported separately above. Mid-transition wheel/touch replays assert TRANSITIONING at the input boundary. Browser startup and 60-frame test deadlines allow slow hosts without relaxing pixel/behavior assertions.

No Lighthouse, physical-device, real-gateway or remote CI performance result is claimed. See [CONTENT.md](CONTENT.md) and [PAYMENTS.md](PAYMENTS.md) for launch dependencies.

## Approved-homepage follow-up (2026-10-10)

Only TRANSITIONS[5] (Connect → Explore) and [6] (Explore → Events) changed: Quad 1100 ms + Fest 1800 ms = 2900 ms, then Fest 2900 ms. Progress and eases are identical; fades and nav cuts are untouched. No further Quad extension was needed. The hand-off now has a longer departure and landing; recordings are in ignored perf-results/timing-videos. Software-rendered Chromium at 1× and 4× was played through to held targets. Frame pacing still reflects this host and is not a claim of hardware 60 fps. Elapsed includes settling after the 2900 ms timeline.

| CPU | Stops | Elapsed ms | Frame p50 ms | Frame p90 ms |
| --- | --- | --- | --- | --- |
| 1× | 5 → 6 | 3140.7 | 33.3 | 33.4 |
| 1× | 6 → 7 | 3192.3 | 33.3 | 66.7 |
| 4× | 5 → 6 | 3174.9 | 49.9 | 83.4 |
| 4× | 6 → 7 | 4619.0 | 66.6 | 83.4 |

The director passed 34/34. Follow-up held-stop regression compares commit 8296e48 (the website explicitly approved by the user) at ≤0.3%; maximum differences: desktop 0.0461%, mobile 0.1701%. The allowed Archive/See all media links are included. The original prototype suite remains unchanged at its previous 1.3% limit: mobile differences from the original prototype already exceeded 0.3% before approval. This follow-up does not claim original-prototype mobile parity at 0.3%. Only reference runtime durations for transitions 5/6 are adjusted; the other 10 transition references and all original stop images are untouched.

## Follow-up route and layout budgets

Final production gzip: home 79.37 KB; normal event/archive list 0.27 KB; archive detail and media 2.05 KB; registration 27.40 KB; status 23.37 KB. Limits are decimal KB: 129 / 5 / 30. The gallery module remains below 4 KB. Test image/video files are excluded from production imports and guarded at build verification.

CLS max 0.017295 across 30 desktop/mobile page/state cases (limit 0.02), measured by PerformanceObserver session windows from initial navigation. Includes font load and mock screen hydration; recent-input shifts are excluded by the CLS definition. This is a local browser measurement, not a slow-network Lighthouse result. Raw observations, route byte counts and the completed test summary are in [verification/followup/REPORT.md](verification/followup/REPORT.md).


## Integrated cursor cost and final budgets (2026-10-10)

The app adapter adds no perpetual loop or browser dependency. A native 120-pointer-event sweep on /events/ at 3× CDP CPU throttle measured 9317.3 ms style work in the initial inherited-variable implementation and 572.9 ms after replacing it with cached, non-inherited individual translate/rotate properties and avoiding repeated root attribute writes. Final enabled script/style/layout/task totals were 75.6 / 572.9 / 61.4 / 1786.8 ms. Disabled adapter: 3.5 / 69.2 / 14.5 / 484.5 ms. One sample per case; disabled baselines differ before/after due host conditions. The roughly 94% observed style reduction is a local comparison, not a controlled hardware/FPS result. [Raw measurements and method](verification/interactions/REPORT.md). Prior transition frame targets remain unmet on the software-rendered host.

Final production gzip, decimal KB: home 82.08; ordinary event/archive list 2.31; archive detail/media 4.09; registration 29.44; status 25.41. Limits 129 / 5 / 30; all pass. CLS max 0.016257 (30 cases, limit 0.02). Entire final verification: 44 unit, 143 browser tests passed. [Exact route bytes](verification/interactions/size.json).

## Official-content release budget method (2026-10-11)

The new reviewed-media feed adds about 1 KB of browser JavaScript. Ordinary content/event pages retain the 4 KB gzip budget. The media gallery has a documented 6 KB total / 5 KB script budget; home remains 129 KB and register/status 29 KB. The registration route is withheld before reveal, so the size traversal substitutes its emitted production island into the status page’s identical Preact hydration/bootstrap shell. This measures its reachable production JavaScript without publishing a fixture event. Account-connected payment performance remains unmeasured.

## Official-content release measurements (2026-10-11)

Measured 2026-10-11T06:30:51.499Z on ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver-5.0.0), Chromium 156.0.8078.4, 1440 × 900 and CDP 3× CPU throttle. Same rAF method as above, ambient off, fonts ready, no concurrent browser tests.

| Transition | Prototype p50 / p90 ms | Production p50 / p90 ms | Production samples |
| --- | ---: | ---: | ---: |
| 0 → 1 | 33.3 / 50.0 | 33.3 / 33.4 | 99 |
| 3 → 4 | 33.3 / 50.0 | 33.4 / 50.0 | 68 |
| 7 → 8 | 66.7 / 100.1 | 66.7 / 83.4 | 50 |
| 11 → 12 | 50.0 / 66.7 | 49.9 / 50.1 | 76 |

The p50 ≤20 ms / p90 ≤33 ms target remains unmet on this host; no hardware-laptop smoothness claim is made.

Current home JS: 85011 gzip bytes; ordinary content/event pages 2435; media 5304; status 22722; registration island/shell 26735. All route budgets pass. Final local checks: 74 unit and 193 browser tests. [Raw results and limits](verification/official-content/REPORT.md).
