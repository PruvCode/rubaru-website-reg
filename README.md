# RUBARU — website registration edition

IIIT Kalyani’s student-led freshers community website (the approved SVG/canvas story stage and static Astro pages), with **RUBARU: MAITRI** registration on the site itself: a First Year and a Second Year form, saved to a private Google Sheet by Google Apps Script. Organisers coordinate payments **offline**; the website never collects or starts a payment.

This repository was created from `PruvCode/Rubaru-website` at commit `5977339` (main, 13 October 2026) with a fresh history. The original repository, its Worker, D1 databases and its Razorpay/Cashfree work (`fix/cashfree-payment-migration`) are untouched; to restore online payments, work from that repository.

## How registration works

```
Student ─► website form (Google sign-in) ─► Apps Script doPost ─► Sheet ─┬─► public counters (doGet, counts only)
            First Year 1613–1852 · Second Year 1401–1612                     │
Organiser ─► Sheet → MAITRI → Admin dashboard (approve, confirm offline payment, cancel)
```

- A submitted form is a **request**; the student sees a registration ID such as `MAITRI-FY-0042`. A pass counts as **SOLD** only when an organiser confirms the offline payment in the dashboard, which writes a row to the `Allocations` sheet under a script lock.
- Four inventories: First Year Early Bird ₹489 (25) and Regular ₹639 (75); Second Year Early Bird ₹689 (10) and Regular ₹839 (65). 175 passes in total.
- The website shows live SOLD/remaining counters (refreshed every 20 s), and an Early Bird sold-out popup that continues on the same page with the Regular pass.

Read [docs/REGISTRATION.md](docs/REGISTRATION.md) for the design, status model, recovery and limits, and [docs/GOOGLE-SETUP.md](docs/GOOGLE-SETUP.md) for the one-time organiser setup.

## Repository

- `apps/web/`: the static website. The registration page is `src/pages/events/[slug]/register/` with the `MaitriRegistration` and `YearForm` islands.
- `integrations/google-apps-script/`: the backend: registration endpoint (`doPost`, with Google sign-in verification), ledger, offline-payment confirmation, reconciliation, public counters (`doGet`) and the organiser dashboard (`Admin.html`).
- `packages/`: contracts, art, UI, stage and generated design tokens.
- `tests/unit/maitri-apps-script.test.ts`: runs the real `.gs` files against in-memory Sheets and a fake Google token check.
- `tests/e2e/registration.spec.ts`: the registration page and dashboard in a browser.

## Local start and checks

Use Node 24 LTS and pnpm 10.28.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm verify:fast   # lint, typecheck, unit tests, production build, size budgets
pnpm e2e           # browser suite (production and fixture builds)
```

`pnpm build` writes `apps/web/dist` and audits it: no private planning data, and no payment-gateway code or payment API may ship. Preview with `node scripts/serve.mjs` at http://127.0.0.1:4321.

## Configuration

After the Google setup (docs/GOOGLE-SETUP.md), set in `apps/web/src/content/events/freshers-party.json` → `registration`:

- `endpoint`: the Apps Script web app `/exec` URL;
- `googleClientId`: the Google sign-in OAuth client ID;
- `adminUrl` (optional): the organiser spreadsheet link shown on `/admin/registrations/`.

Until `endpoint` and `googleClientId` are set, the event shows “Up next” and the register page shows “Opening soon”.

## Deployment

Hosting is not decided yet. The repository contains no deployment configuration on purpose, so nothing here can overwrite the original `rubaru` / `rubaru-staging` Workers or the production domain. Any static host works for `apps/web/dist`; ask the project owner before creating one.
