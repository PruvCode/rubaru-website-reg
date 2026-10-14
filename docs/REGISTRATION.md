# MAITRI registration architecture

## Active components

- Existing Astro native forms and animations, preserved. Browser submits same-origin JSON to `/api/registrations`; no cross-origin Apps Script POST or Google Forms redirect.
- Separate Worker `rubaru-reg-preview`: verifies Google RS256 signature, issuer, audience/authorized party, expiry, verified email, subject and `hd=iiitkalyani.ac.in`. Google keys are fetched from Google's fixed endpoint, never a configurable production issuer.
- Restrictive year/batch policy in `config/maitri.json`. Public activation requires confirmed exact serial ranges for BOTH years; staging requires an explicit email list as well as matching batch and registration-number range.
- Script C: HMAC-SHA256 JSON envelope, five-minute timestamp bound, nonce protection, size/field/schema validation and C-local serialization. Accepts no browser token or admin command. `doGet` is a health check only.
- C writes only `WebsiteIntake` and `WebsiteAudit`. The source is append-only. One email and one registration number per website request, across all statuses. A retry of an identical request ID returns the existing ID; changed details conflict.
- Private importer added to the actual existing A project. A's `withLock` serializes imports with eligibility/payment operations. It copies the exact 22 columns into `Registrations` with `PENDING_REVIEW`, `NOT_VERIFIED`, `SUBMITTED`; no assigned tier or price. Conflicts stay out of the canonical ledger and are audited once.
- Script A remains private and is the only allocator. Its actual observed `confirmPayment` rechecks eligibility, duplicate confirmed email/number and tier capacity under its own lock, then updates one row. No public admin web app is created.

## Counts

Existing Script B is HTMLService, not a JSON API. The Worker does not append `format=json` or pretend CORS works. Instead it sends an authenticated `{action:"counts"}` HMAC envelope to Script C, which reads the **same canonical Registrations ledger** as B. Only rows with `PAID_CONFIRMED`, `APPROVED`, `VERIFIED_OFFLINE` count. The browser receives aggregate numbers only. Script B remains unchanged.

Counts are read again every 20 seconds while visible. A malformed, stale (>60 seconds), over-capacity or unavailable response clears displayed counts; the UI displays unavailable rather than a fabricated zero or stale live total. Price/capacity constants never masquerade as sales. Sold-out dialogs offer ₹639/₹839 regular passes only for the same year. C also checks capacity when accepting requests, and A rechecks at actual confirmation: a pending request is not a reservation.

## Why two scripts do not share a lock

Google's [LockService documentation](https://developers.google.com/apps-script/reference/lock/lock-service) scopes `getScriptLock` to the script. Keeping different tabs under a single writer per tab avoids the old cross-script append race. A alone appends/modifies its canonical rows and audit. C alone appends its inbox/audit; A only reads those rows.

A failed import after canonical append can be retried without duplicate rows; the import audit is repaired. A legacy Google Form submission racing a website request can cause an import conflict, never a second native canonical registration. **Before public activation, retire legacy intake and validate that no other code or manual editor writes the canonical ledger.** Staging is not permission to open public registration. Conflicted website requests require private organizer resolution and notification; do not ask for payment until imported and approved.

## Privacy and operational limits

A valid WhatsApp number is mandatory for every year and tier and is normalized to +91XXXXXXXXXX. Optional group consent starts unchecked. Declining group membership preserves the number and records NO with blank group-consent version/time. Opting in records version/time and explains phone visibility; opt-out is by organizer email. Essential updates use college email.

The Worker stores no registrations and logs event/status codes only. The public `/api/config` exposes a public OAuth client ID and closed/staging mode, never allowlist or secret. Google key cache contains only public keys. Same-origin checks, bounded body reading, strict schema checks and spreadsheet formula escaping apply at trust boundaries.

Google Sheets has no multi-tab transaction. Intake success means the inbox row was saved, not that an organizer has approved it. Import errors need monitoring in Apps Script Executions/Audit. A spreadsheet editor can bypass code; keep editor access restricted. Real concurrent Google executions, quota behavior, Google consent and the complete live sign-in → Sheets → private import → offline confirmation sequence must be tested with the named tester before activation. Local simulated Sheets tests do not establish these external facts.

The verified account/setup steps are in [GOOGLE-SETUP.md](GOOGLE-SETUP.md). Legacy docs or old `integrations/google-apps-script` deployment instructions are superseded.
