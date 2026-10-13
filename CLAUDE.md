# CLAUDE.md

RUBARU, the IIIT Kalyani freshers site: a pnpm monorepo with an Astro static app and a TypeScript animation engine. MAITRI registration uses two Google Forms, a Google Apps Script backend (integrations/google-apps-script) and offline payment confirmation; this repository has no online payment and no Worker.

- **Start with** `docs/REGISTRATION.md` (registration) and `docs/ARCHITECTURE.md` (site and stage). If this repo came inside the handoff folder, read `../../HANDOFF.md` and `../../handoff.json` too; they hold the current status and the ordered next steps.
- **Keep the approved design exactly.** The behavioural reference is `reference/prototype/`. The rules:
  - One gesture plays exactly one transition, then the story holds.
  - Input during a transition is ignored, never queued.
  - Never invent event info.
- **Animation rules:**
  - World code writes through `$q` / `$qa` / `$l`.
  - Anything animated inside an SVG needs a hook attribute: `data-pup`, `data-loop`, `data-ring`, `data-a`, `data-bush`, `data-lx`, `data-ob`, `data-pc`, `data-l`.
  - `packages/art` and `packages/ui` must stay DOM-free.
- **Checks:**
  - `node packages/tokens/scripts/build.mjs`
  - `npx tsc -p packages/<art|ui|tokens|stage>`
  - `pnpm verify` (lint, typecheck, unit, production build, budgets, built-site Playwright)
  - `pnpm perf` (CDP 3× CPU benchmark; raw results in perf-results)
  - Read docs/PERFORMANCE.md and docs/CONTENT.md for measured limits and launch confirmations.
- **Commits:** author PruvCode; no AI attribution trailers.
