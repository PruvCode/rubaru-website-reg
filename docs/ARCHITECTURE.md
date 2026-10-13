# Rubaru web: architecture

> **This edition:** registration uses Google Forms, Apps Script and offline payment confirmation ([REGISTRATION.md](REGISTRATION.md)). Sections below about the Cloudflare Worker, D1, Razorpay or online checkout describe the original `PruvCode/Rubaru-website` repository and do not apply here.

This document explains how the site is built and why. It is written for the next engineer, human or Claude Code, who has to change it without breaking the two things that matter most:

- **The story.** The homepage plays thirteen held stops: one scroll plays one complete animation, then holds.
- **Frame time on a cheap laptop.** It must stay smooth there too.

The evidence behind the version choices is in [research/2026-10-09-stack.md](research/2026-10-09-stack.md). Individual decisions are recorded in [adr/](adr/).

---

## 1. What we are building

| Surface | What it is | Rendering |
|---|---|---|
| `/` | The story: four worlds and thirteen stops, with a live event carousel at stop 07 and a media lightbox at stop 10. | Static HTML shell, plus the **stage** (a client-side animation engine) |
| `/events/` | The current and upcoming events. | Static HTML |
| `/events/<slug>/` | One event: facts, schedule, FAQ, last time, contact, and a sticky register bar. | Static HTML |
| `/events/<slug>/register/` | The registration form and payment. | Static HTML + one Preact island |
| `/payment/status/` | The result of a payment (success, pending, failed), read back from the API. | Static HTML + island |
| `/events/archive/`, `/media/` | Past events and real media. | Static HTML plus a small vanilla dialog/filter script when needed |
| `/about/`, `/history/`, `/team/`, `/join/` | Approved community information; recruitment remains opening soon. | Static HTML |
| `/admin/` | Protected upload and reviewer workspace. | Static HTML + small vanilla controller |
| `/404` | Not found. | Static HTML |

Non-negotiables carried over from the design system (`reference/prototype`, and the published Design System artifact):

- The brand, palette, Swiss type scale and the illustration system stay exactly as designed.
- **The discrete director.**
  - One gesture (wheel burst, trackpad flick, swipe, key) plays exactly one transition, and the result is a held stop.
  - Input during a transition is ignored, never queued.
  - The carousel and the lightbox never move the story.
- Event data is real or absent. Nothing is invented: unknown fees, dates and forms stay empty until the organisers fill them in.

---

## 2. The system at a glance

```
                     build time (Node 24, Astro 6 / Vite 7)                     run time (browser)
 ┌──────────────────────────────────────────────────────────────┐   ┌─────────────────────────────────────────────┐
 │ src/content/events/*.json ─┐                                 │   │ HTML (SSR'd text, nav, footer, forms)       │
 │ src/content/media.json  ─┼─► content collections (Zod) ─┐  │   │   ├─ module script mounts [data-rb-home]        │
 │                            │                              │  │   │   │     └─ @rubaru/stage  (zero-dep TS)     │
 │ @rubaru/tokens ──► tokens.css (both themes)               ├─►│──►│   ├─ Preact island: RegistrationForm        │
 │ @rubaru/art (DOM-free) ──► SVG strings (event art, cards) │  │   │   │     ├─ Valibot (@rubaru/contracts)       │
 │ @rubaru/ui  (DOM-free) ──► HTML strings (buttons, cards)  ┘  │   │   │     └─ PaymentProvider ─► Razorpay     │
 │                                                              │   │   └─ native cross-document view transitions│
 └──────────────────────────────────────────────────────────────┘   └─────────────────────────────────────────────┘
                 │ dist/ (static files)                                         │ fetch('/api/…') same origin
                 ▼                                                              ▼
       Cloudflare Workers static assets  ◄──────── one Worker ─── run_worker_first: ['/api/*']
       (_headers: CSP, caching, HSTS)                 orders · verify · webhook · registrations (D1) · private media (R2)
```

### The packages and the direction of dependencies

```
@rubaru/tokens      design tokens → CSS custom properties + typed constants
@rubaru/contracts   Valibot schemas + types for every API request/response (shared with the Worker)
@rubaru/art         characters, rig, poses, motion maths, world kit, event art           (no DOM)
@rubaru/ui          HTML builders: Button, StatusPill, cards, nav, footer        → art   (no DOM)
@rubaru/stage       the browser runtime: scenes, renderer, worlds, director      → art, ui
apps/web            Astro site                                                   → everything above
apps/api            Worker API, Access JWT, D1/R2, durable outbox                  → contracts
```

`art` and `ui` compile with `lib: ["ES2023"]` and no DOM types. Code that touches `document` there fails type checking, which is what keeps them safe to run during Astro's server render. The packages are source-only workspace packages: Vite compiles their TypeScript directly, so there is no package build step and no stale `dist/`.

---

## 3. The stage: rendering architecture

### 3.1 What was slow, measured

The prototype was profiled with Chrome traces under 4× CPU throttling (`tools/bench`, method in §8). The worst transition, events → belong, averaged **99 ms per frame (p90 150 ms)**. That is about 10 fps on a slow laptop.

Where one such frame goes (34 frames, totals ÷ frames):

| Phase | ms / frame | Cause |
|---|---|---|
| Script in rAF callbacks | ~35 | `querySelector[All]` every frame (16 ms), forced layout from `getBoundingClientRect` (3 ms), SVG attribute writes. **The animation maths itself was under 3 ms.** |
| Style recalc | ~13 | Thousands of SVG `transform` attribute writes. One quad transition writes 21,734 joint transforms. |
| Layout | ~5 | Layout reads interleaved with writes |
| Paint | ~19 | Whole illustration layers repainted because one element inside them moved |
| Layerize | ~22 | Paint changes force the compositor layer tree to be rebuilt every frame |

Two experiments ruled out the obvious culprits:

- **The characters.** Hiding them with `visibility: hidden` saved only about 18%.
- **JavaScript speed.** The engine's maths is cheap.

The cost is the **browser rendering pipeline reacting to SVG DOM mutation.** A framework would not fix that: React or a GSAP timeline mutating the same SVG would have the same profile. The fix is architectural.

### 3.2 The design: a hybrid compositor

Everything the browser does well stays with the browser. Everything that changes every frame leaves the DOM.

```
world layer (div.rb-layer, CSS transform/opacity only → compositor)
 ├─ <svg>      static run      rasterized once by the browser, never repainted
 ├─ <canvas>   live plane      characters + animated props, redrawn only when they change
 ├─ <svg>      static run      (paint order is preserved exactly)
 └─ …
type / UI layers               real HTML text (selectable, accessible, SSR'd), transform/opacity only
```

**1. Split by liveness, not by layer.** `WorldScene` (`packages/stage/src/render/scene.ts`) scans every SVG in a world for *hook* attributes: the attributes the world code uses to address the things it animates.

- The hooks are `data-pup`, `data-loop`, `data-a`, `data-ring`, `data-bush`, `data-lx`, `data-ob`, `data-pc` and `data-l`, plus the pixel-dissolve `rect[data-t]`.
- An SVG without hooks is untouched.
- An SVG with hooks is cut, in paint order, into **static runs** and **live planes**:
  - Static runs are cloned SVGs, still rendered by the browser at full fidelity: text, gradients, clip paths.
  - A live plane is one `<canvas>` per consecutive run of live elements.

**2. Characters are CanvasPuppets.** A `CanvasPuppet` is compiled from the exact markup `puppetSVG()` emits, so it is the same art as the design system and the server render.

- It replays the rig (joint matrices, view swaps, head turns, faces, blinks, held props, contact shadows) onto Canvas 2D.
- Every operation of the old DOM puppet has a one-to-one counterpart, which is why parity holds.

**3. The world code did not change.** The original SVG stays as a **detached model**.

- The world code reads and writes it exactly as before, through the scene-aware `$q` / `$qa` / `$l` lookups, which are cached so the frame loop no longer walks the DOM.
- A `MutationObserver` mirrors those writes into the compiled draw trees. A plane redraws only when something on it changed.
- Writes to a static element (a missing hook) are reported in development.

**4. Planes track the viewport.** A world-layer plane covers only the part of its layer that is visible.

- It reads the layer's own CSS transform, re-centres when the camera leaves the covered region, and renders at the layer's zoom.
- So characters stay crisp in push-ins (the prototype's `will-change` layers blurred), and memory stays bounded at about 2× the screen per plane.
- Only the visible world, plus the next one during a hand-off, holds canvas memory.

**5. One clock.** `runtime/ticker.ts` is the only `requestAnimationFrame` loop. A frame runs, in order:

1. The transition timeline or cut.
2. Ambient life.
3. Card performers.
4. The scene flush.
5. The governor.

The loop sleeps when idle, and the browser already pauses rAF in background tabs.

**6. A quality governor.** `runtime/quality.ts` picks a starting tier from device hints (`hardwareConcurrency`, `deviceMemory`, `saveData`). It then watches real frame pacing during transitions and steps down when frames are consistently late. It never steps back up within a session, so it cannot oscillate.

| Tier | Canvas DPR cap | Ambient fps | CSS (`[data-quality]`) |
|---|---|---|---|
| high | 2 | 30 | full |
| medium | 1.5 | 24 | full |
| low | 1 | 10 | no backdrop blur, no soft shadows |

### 3.3 Why not …

| Option | Why not |
|---|---|
| **GSAP / Motion / anime.js** | They sequence values; they do not make SVG mutation cheaper. Our motion is already a pure function of `p` (tracks, eases, planted-foot walks), and the director owns timing. Shipping them would add ~25–70 KB for nothing. |
| **Rive / Lottie** | The art is procedural: one rig, 6 characters, ~120 poses, tracks generated per world. Re-authoring it in a timeline tool would freeze the design and add a 150+ KB WASM runtime. |
| **PixiJS / WebGL** | It is the fastest raster path, but it needs sprite atlases (the rig art is vector and is shown at 0.33×–4.2× scale), handling of lost WebGL contexts, and a second pipeline for text. Canvas 2D is GPU-accelerated in every current browser and is fast enough at our draw counts (§8). The renderer is isolated behind `Plane.draw`, so a WebGL backend could be added later without touching worlds. |
| **OffscreenCanvas in a worker** | Supported everywhere now (Safari 16.4+), but planes must stay frame-synchronous with the HTML type layers that move with them. Drawing is the cheap part. It remains an option for the plane draw only (ADR 0003). |
| **A React/Preact SPA** | The site is content plus one engine. An MPA ships about 0 KB of framework JS on most pages; islands hydrate only the form. |

---

## 4. The app: Astro 6, static first

**Astro 6.3, `output: 'static'`.** Every page is prerendered HTML. JavaScript ships only where it does something:

- the stage on `/`
- the registration island on register pages
- the status island

**Content collections** (`src/content.config.ts`, Zod 4 via `astro/zod`) validate events and media at build time, so a typo in a date or a status breaks the build, not the page.

- The event status lifecycle (`soon → next → open → closing → live → ended → memories`) is a schema enum.
- Registration fields per event are data, not code.

**The homepage** server-renders:

- the nav, the footer, the full story text (all 13 stops) as semantic HTML for search engines and screen readers, and the hero copy for LCP;
- dual desktop/mobile `homeShell()` opening worlds inside `[data-rb-home]`. One module script mounts the stage and adopts those existing nodes. There is no custom element. A noscript outline links to the event and media pages.

With reduced motion (or JS off), the visitor gets the readable story and the stage plays short fades.

**Other platform choices:**

- **View transitions:** native cross-document view transitions (`@view-transition { navigation: auto }`, Chrome 126+, Safari 18.2+; others navigate normally). There is no ClientRouter, because it conflicts with Astro's CSP.
- **Fonts:** Instrument Sans and Instrument Serif are self-hosted as WOFF2 with preloads and metric-matched fallback faces, so there is no layout shift and no third-party request.
- **CSP:** Astro's built-in `security.csp` hashes every inline script and style into a `<meta>` policy. Headers it cannot set are in `public/_headers`: `frame-ancestors`, HSTS, `Permissions-Policy`, and a Report-Only shadow policy for Razorpay.
- **SEO:** canonical URLs, Open Graph, `@astrojs/sitemap`, and JSON-LD `Event` on every event page (only with real dates and venues).

---

## 5. Registration and payments

The goal: a visitor fills in the event's form and pays, without leaving the site. Amounts are never decided by the browser.

```
Browser (island)                          Our API (Cloudflare Worker)              Razorpay
────────────────                          ──────────────────────────────────              ────────
1 validate form (Valibot, same schema) ──► POST /api/registrations
                                           validate again (same schema)
                                           price from server config, not the client
                                           create registration (pending)
                                           POST /v1/orders {amount, receipt, notes} ──────► order_id
                          ◄── {registrationId, orderId, amount, currency, keyId, prefill}
2 load checkout.js (on demand)
  open Checkout {key, order_id, amount, prefill, theme, modal.ondismiss}
                                                                                 ◄──────► payer pays
3 handler({razorpay_payment_id, razorpay_order_id, razorpay_signature})
  ──────────────────────────────────────► POST /api/payments/verify
                                           HMAC_SHA256(server order_id + "|" + payment_id, secret)
                                           fetch payment; confirm only captured + matching amount/currency/order
                          ◄── {status: 'confirmed', registrationId}
4 go to /payment/status/?r=<registrationId>   (requires a private capability token; ID alone reveals nothing)
                                           POST /api/webhooks/razorpay ◄──── order.paid (source of truth,
                                           verify X-Razorpay-Signature over the raw body,      retries for 24 h)
                                           dedupe on x-razorpay-event-id
```

**Where things live:**

- **`@rubaru/contracts`** holds the request and response schemas. The island and the Worker import the same file, so the two cannot drift.
- **`PaymentProvider`** (`apps/web/src/lib/payments/`) is the seam:
  - `RazorpayProvider` loads `checkout.js` only when Pay is pressed, and maps every Checkout outcome to one result type: paid, dismissed, failed (with the Razorpay error code), or timeout.
  - `MockProvider` simulates all of those for local development and end-to-end tests.
- **`ApiClient`** is a typed `fetch` wrapper. It handles timeouts, idempotency keys on create, and typed errors. Any other status, network failure or invalid response becomes a typed error the form can show.
- **The mock backend.** With `PUBLIC_API_MODE=mock`, the API client talks to an in-browser mock that implements the contract. Fixture builds cover all outcomes without taking money. Production uses the same-origin Worker.

**The backend contract** is specified in [PAYMENTS.md](PAYMENTS.md): routes, payloads, state machine, webhook handling and the security checklist. The implementation in apps/api follows it. Prices/capacity use an atomic D1 insert; signed Access identities govern private media. Sheets and email are durable outbox deliveries, never the authoritative payment record. Account-connected test/live QA still requires configured credentials.

---

## 6. Accessibility

- **Keyboard:**
  - every stop is reachable (arrows, PageUp/PageDown, Space, Home, End);
  - the chapter rail is a list of buttons;
  - the lightbox traps focus and restores it on close;
  - the carousel scrolls with its own keys.
- **Reduced motion:**
  - transitions become short fades;
  - ambient life is off;
  - parallax is off.
- **WCAG 2.2.2 (Pause, Stop, Hide):** every page has a footer text control, **Reduce motion / Motion on**, remembered in localStorage `rubaru:motion` and `html[data-motion]`. On the homepage it calls the preserved stage motion API immediately: ambient life stops and navigation uses reduced fades. OS reduced motion always takes precedence. No floating motion control or glass blur is placed over the stage.
- **Media dialogs:** native modal top layer makes the page inert and covers the navbar. A single original SVG (never the renderer’s split runs) fills an aspect-ratio box clipped to its rounded frame. Viewport-derived width reserves the caption/control height and 24 px gutters (16 px on mobile/landscape phones). Previous, next and close have 44 px targets below the art.
- **WCAG 2.3.1 (flashes):** the memories camera flash is capped at 0.8 opacity and stays under three flashes per second.
- **Screen readers:**
  - every stop announces "Chapter n of 9, label: stop" in a polite live region;
  - the illustrations are `aria-hidden`;
  - the story text is in the document.
- **Contrast:** the type tokens were checked in the design system. Glass panels carry their own contrast and never rely on the blur behind them.

---

## 7. Delivery: Cloudflare

The production deploy command uses apps/api/wrangler.jsonc: one Worker with static assets from apps/web/dist, a same-origin /api/* route, D1 and private R2 bindings, and a five-minute outbox scheduler. apps/web/wrangler.jsonc remains available for a static teaser-only deployment. There is no Astro adapter.

Hashed assets are cached for one year. HTML revalidates. API, private status and media responses use no-store; withdrawn media cannot remain accessible through a public bucket URL. Worker responses set their own security headers because public/_headers applies to static assets.

Secrets are Wrangler settings. Private planning is ignored in config/private; only the reviewed public event projection enters the static build. pnpm build scans emitted HTML, JS, JSON and sitemap for confidential and retired content. Official reveal, registration opening, completion and media approval require explicit gates; dates never publish them. See [OPERATIONS.md](OPERATIONS.md), [CONFIGURATION.md](CONFIGURATION.md) and ADR 0010.

---

## 8. Performance: budgets and how they are checked

| Budget | Target | Check |
|---|---|---|
| Transition frame time, 3× CPU throttle, 1440×900 | p50 ≤ 20 ms, p90 ≤ 33 ms | `pnpm perf` (Playwright + CDP throttling) |
| Main-thread work per frame (style + layout + paint + layerize + script) | ≤ 8 ms at 1× | future timeline trace, by phase |
| LCP (home, mobile, Fast 4G) | ≤ 2.0 s | future Lighthouse validation |
| CLS on new pages | ≤ 0.02 | Playwright PerformanceObserver, desktop/mobile |
| JS on `/` (gzip) | stage ≤ 110 KB, total ≤ 129 KB | `size-limit` |
| JS on ordinary content/event/archive pages | ≤ 4 KB gzip | route dependency traversal + `size-limit` |
| JS on media gallery | ≤ 6 KB gzip total; scripts ≤ 5 KB | route traversal, including the reviewed live media feed |
| JS on register and status pages | ≤ 29 KB gzip (Preact + Valibot + forms) | route dependency traversal + `size-limit` |
| Canvas memory while holding a stop | ≤ 2.2 × screen pixels per plane | planned scene pixel-memory audit |

**How frame time is measured.** `scripts/perf.mjs` launches Chromium with CDP 3× CPU throttling, plays transitions and records rAF intervals: p50, p90, p99, and frames over 33 ms. These are presentation intervals, not main-thread work durations. The inherited Python harness contains the earlier timeline/profile method. Lighthouse, Long Animation Frames, main-thread phase aggregation and physical low-end hardware remain additional performance validation, not claims made by the current verify command.

The same script measures the immutable prototype preview (`reference/preview`) for comparison. Results are recorded in [PERFORMANCE.md](PERFORMANCE.md).

---

## 9. Testing

| Layer | Tool | What |
|---|---|---|
| Unit | Vitest 4 + happy-dom | Matrix/rig transforms, contracts, API client/providers, real SQLite migrations, server pricing/capacity races, signed JWT/payment validation, private media, outbox and Apps Script |
| Story behaviour | Playwright 1.64 | The 34 director tests ported from the prototype suite: one gesture = one stop, no queueing, carousel isolation, swipe, keys, resize, reduced motion, footer hand-off, lightbox, history, ambient life |
| Visual parity | Playwright | 13 stops and 60 transition frames per viewport vs immutable reference renders (user threshold 1.3% of pixels; event artwork 0.3%) |
| Pages | Playwright + axe-core | Every route at two viewports has zero serious/critical axe violations; the form validates; mock payment flow reaches each status |
| Performance | Playwright + CDP | JS budgets enforced; frame timing reported honestly against §8 targets (Chromium/CDP) |

---

## 10. Where to change what

| I want to… | Change |
|---|---|
| add or edit an event | `apps/web/src/content/events/<slug>.json` (schema in `src/content.config.ts`) |
| change copy in the story | the world builders in `packages/stage/src/worlds/*.ts` (type layers) |
| change a pose or a performance | `packages/art/src/cast/poses.ts`, and the world's track keys |
| add something that animates inside an illustration | give it a hook attribute (`data-l="…"`). The scene makes it live. |
| change colours or type | `packages/tokens/tokens.json`, then `pnpm tokens` |
| change the payment flow | `packages/contracts` first, then the island, then the backend |

## Production verification notes

Astro 6.3.7 does not accept style-src-attr in security.csp.directives and collects island style hashes globally. integrations/style-attributes.ts adds style-src-attr 'unsafe-inline' to the generated meta policy, preserving script hashes (including FIT_SCRIPT) and style-element hashes. This permits the approved procedural SVG/HTML inline style attributes. Frame ancestors remain an HTTP header; Razorpay diagnostics are Report-Only until live account QA confirms hosts.

Fixture builds output dist-test; normal builds output dist and omit all test routes. See CONTENT.md for intentional replacement of placeholder registration/calendar/social controls. The actual quality governor is 10/24/30 ambient fps; the pasted 9 fps was a transcription error.

## Archive, real media and character payment screens

Production archives require explicit organizer completion and a verified recap before an ended/memories projection is released. Status alone does not authorize publication. The optional archive object carries supplied recap, highlights and aftermovie metadata. Real media has a static collection plus a reviewed Worker feed. Private uploads require Digharsh’s configured reviewer identity and recorded consent under the current policy. The illustrated story tiles are separately labeled story illustrations; no invented photo counts remain. Three to six approved featured photos can appear in the homepage footer area without changing stage tracks. The Zod content bridge delegates validation to the shared Valibot schemas. Fixture and production content caches are isolated so test assets cannot leak into publication.

Payment characters are build-time posed SVG from @rubaru/art. They ship once per screen as static HTML; the island switches their visibility and uses transform/opacity CSS only. No stage or canvas code ships on these routes. Details → Review → Checkout → Status uses the server order amount and expiry; edits and fresh-order retries keep the registration ID. See PAYMENTS.md for the new routes and reconciliation requirements.

Follow-up held-frame comparison uses the approved pre-change commit as its 0.3% baseline. Original-prototype checks retain their original 1.3% tolerance; these are separate measurements. Only TRANSITIONS[5] and [6] have regenerated mid-transition references.

## App interaction adapter

The static app adds a small shared vanilla pointer adapter and a native dialog mobile menu. It composes independent CSS translate/rotate with the approved transforms; it never writes story progress, rig transforms or director state. Cursor offsets are cleared on director transitions, commits and lightboxes. Only cached visible-world layers, hovered controls and static facial groups get non-inherited translate/rotate properties; callbacks are scheduled only when input arrives. Inherited per-frame CSS variables were removed after their SVG style cost was measured. The same stored pause applies across all routes. See [INTERACTIONS.md](INTERACTIONS.md) for details and verification.
