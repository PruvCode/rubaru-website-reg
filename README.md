# RUBARU — native registration staging

Claude's private-repository baseline `ff44822` is preserved. This branch connects the existing premium Astro UI to a separate stateless Cloudflare Worker. No online payments, Google Forms embeds, or production resources are used.

## Registration flow

Native First/Second Year form → Google ID token → `/api/registrations` Worker → signed HMAC envelope → Script C `WebsiteIntake` → private Script A importer → `Registrations`.

Only Script A confirms eligibility, verifies offline payments and allocates tickets. Its existing private **MAITRI Admin → View Dashboard** remains the admin interface. A submitted request never increments sold counts.

The independent A/C locks do not coordinate. Therefore C never writes A's `Registrations` or `Audit`: C owns the append-only `WebsiteIntake` and `WebsiteAudit` tabs. The importer is installed in A and uses A's existing `withLock`. It rechecks email, number and request ID before appending, and repairs a missing import audit on retry. Neither importer nor admin functions are deployed publicly.

## Rules

| Year | Registration numbers | Early Bird | Regular |
| --- | --- | --- | --- |
| First | 1613–1852 | ₹489 × 25 | ₹639 × 75 |
| Second | 1401–1612 | ₹689 × 10 | ₹839 × 65 |

Deadline: **Tuesday, 20 October 2026, 11:59 PM IST**. Event: **25 October 2026, 12:00–20:00 IST, UTSAV BANQUET HALL**.

Public mode fails closed until the exact email serial ranges for both batches are verified. Staging also requires an explicit allowlist in BOTH the Worker and C, a college hosted-domain Google identity, and the matching year/batch. An empty list permits nobody. The authorized test account is configured server-side; it is never sent in public configuration responses.

## Setup and verification

Read [docs/GOOGLE-SETUP.md](docs/GOOGLE-SETUP.md) for exact account steps and [docs/REGISTRATION.md](docs/REGISTRATION.md) for architecture and limits.

Use Node 24 and pnpm **10.28.0**:

```sh
pnpm install --frozen-lockfile
pnpm verify:fast
pnpm exec playwright test tests/e2e/registration.spec.ts
pnpm check:worker
pnpm deploy:preview
```

The only deploy target is `rubaru-reg-preview`, without routes, databases or existing Worker bindings. Registration defaults to `closed`. Never deploy to `rubaru`, `rubaru-staging`, the original domain, or the original repository.

The old `integrations/google-apps-script` implementation is retained as historical code/test coverage. Its schema differs from the live 22-column Script A. **Do not install or deploy it over A.** The active integration is `integrations/apps-script-intake/Code.gs` plus `PrivateImport.gs` in A.
