# Google account steps — isolated staging only

The administrator-managed OPEN/CLOSE design and separate production preparation are documented in [REGISTRATION-CONTROL-AND-CUTOVER.md](REGISTRATION-CONTROL-AND-CUTOVER.md). `REGISTRATION_MODE` is now a deployment safety policy; the private shared `RegistrationControl` tab is the everyday switch. Missing shared state fails closed. Install the private panel and initialize CLOSED before updating Script C or enabling its staging policy. Production cutover requires a separate final owner approval.

Registration closes **Tuesday, 20 October 2026, 11:59 PM IST** (`2026-10-20T23:59:00+05:30`). Script C, the Worker and the page all enforce this time; imports and organiser actions keep working afterwards.

Use **iiitkalyanifreshers@gmail.com**. Keep the existing production site, Workers, D1, secrets and original repository unchanged. The test spreadsheet found in the authorized Drive account is **MAITRI REGISTRATION TEST**:
https://docs.google.com/spreadsheets/d/1p-sbPOl-cso31V4B2boQc7qA0rhHeZ2icGz44PoUOks/edit

## 1. Private Script A importer (never deploy A publicly)

### Verified account setup — 14 October 2026

- The private `PrivateImport.gs` file is installed in Script A; the original admin code remains intact and private. Its one-minute `importWebsiteRequestsScheduled` trigger has a successful recorded execution and 0% reported errors. The two existing form triggers were preserved.
- Script C is deployed separately as **MAITRI Website Intake — TEST (Script C)**, version 1: https://script.google.com/macros/s/AKfycby9Q2fpssSC7-ndsa23P8ROVr972romxjuLPZo68xKsAIxXFgTmwCTmz8dlDSXAnVkJ/exec . Its health request succeeds; an unsigned POST returns `UNAUTHORIZED`.
- The owner authorized setup and entered the signing credential. It was transferred directly through browser memory to the isolated Worker's encrypted `SCRIPT_C_SIGNING_SECRET`, verified as a `secret_text` binding. No credential value is in this guide or repository.
- C's `PRIVATE_IMPORT_READY` is `true`. The earlier one-student submission/import and duplicate-refusal acceptance checks passed, and their temporary test intake was closed afterward. The updated preview deployment policy is `staging`, limited to `ece25188@iiitkalyani.ac.in`; its shared administrator control starts CLOSED. A production preparation config remains CLOSED until its prerequisites are approved.
- The separate OAuth client is `1063647847116-t090us1vu3aoncf8amscv5gie84obqp3.apps.googleusercontent.com`, restricted to `https://rubaru-reg-preview.iiitkalyanifreshers.workers.dev`. Its test-user entry is saved. The original client was not changed.
- The test spreadsheet is restricted to its owner. Canonical Registrations and WebsiteIntake have the expected 22-column headers, and WebsiteAudit has its expected five headers. No student submission has yet been verified through the live website.

The isolated preview was deployed with deployment ID `15a7d63e7007447fa4a339dd5ca33621`. An owner-supplied live `/api/availability` response dated `2026-10-14T04:26:16.513Z` returned `ok:true`, the exact cutoff, all four correct tier prices/capacities and zero sold. This verifies signed Worker-to-C aggregate reads from the owner's working browser. Automated browser/API access is still blocked, so this evidence is explicitly owner supplied.

Live student sign-in, one-row intake/import, preserved normalized phone with group consent NO, zero confirmed sold and same-email duplicate refusal were verified. The new private controls and independent production preparation require their own live acceptance evidence. Full browser CI must also pass before release is reported ready. The steps below remain the setup/recovery procedure.

The actual existing private Script A is:
https://script.google.com/home/projects/1OybQyVknvPx628IFqbnvEAApK39qWhE3W8btr82SGCELjCB_2qogDaOj/edit

Add a new `.gs` file named `PrivateImport` containing `integrations/apps-script-intake/PrivateImport.gs`. Keep its current Code.gs and 22-column ledger. Do not install the obsolete `integrations/google-apps-script` directory.

After Step 2 creates the intake tabs, signed in as **iiitkalyanifreshers@gmail.com**, in the Script A editor:

1. Select `importWebsiteRequests` in the function dropdown → **Run** → approve the permissions Google shows. The result is `{ imported: 0 }` on an empty inbox.
2. Select `installWebsiteImportTrigger` → **Run**. It removes any older trigger that pointed at `importWebsiteRequests` and installs a one-minute trigger for `importWebsiteRequestsScheduled`.
3. Open **Triggers** (clock icon): exactly one trigger, function `importWebsiteRequestsScheduled`, time-driven, every minute, owner iiitkalyanifreshers@gmail.com. After a few minutes, **Executions** shows it completing (no failures).

Why a separate scheduled entry: time-driven triggers have no UI and may have no "active user", so `importWebsiteRequestsScheduled` checks the trigger's effective user (the admin) instead of Script A's interactive `checkAdmin()`. Invalid or conflicting intake rows are written to `Audit` once (`WEBSITE_IMPORT_INVALID` / `WEBSITE_IMPORT_CONFLICT`) and skipped; they never stop other rows. Optionally add `.addItem("Import Website Requests", "importWebsiteRequests")` to the existing MAITRI Admin menu. No public deployment is involved.

## 2. Separate Script C project

Create or use a **separate, intake-only** Apps Script project. Paste `integrations/apps-script-intake/Code.gs`; do not include PrivateImport or A's admin code in C. Set Script Properties:

| Property | Value |
| --- | --- |
| SHEET_ID | `1p-sbPOl-cso31V4B2boQc7qA0rhHeZ2icGz44PoUOks` |
| SIGNING_SECRET | A newly generated 64-character random hexadecimal value; enter securely, never commit or paste in chat |
| REGISTRATION_MODE | `closed` initially |
| STAGING_TEST_EMAILS | `ece25188@iiitkalyani.ac.in` |
| PRIVATE_IMPORT_READY | `false` until the private A importer and trigger are installed/tested |

Select `setupWebsiteIntake` in the function dropdown and **Run** it as the admin. It verifies the canonical schema and creates only `WebsiteIntake` and `WebsiteAudit`; it refuses incompatible existing tabs. It does not erase or recreate anything.

Deploy **C only** as a Web app, Execute as Me, access Anyone (the Worker authenticates using HMAC, and every unsigned POST is refused). Complete Google account grants yourself if prompted, after reviewing the requested access. Copy its `/exec` URL. Updating source later requires a new deployment version.

After A's importer/trigger is installed, set C `PRIVATE_IMPORT_READY=true`, `REGISTRATION_MODE=staging`. Keep C's explicit test allowlist. Its own batch policy independently refuses public registration until exact serial ranges are confirmed.

## 3. Google sign-in client

An existing public client ID was found in the `rubaru-maitri` Google Cloud project:
`1063647847116-tndv13t9sretj1294jjpf6be73r9qipt.apps.googleusercontent.com`.
It was inspected only; its authorized origins were NOT changed or verified for the new preview. Prefer a separate Web application OAuth client for this isolated preview so the original setup remains unchanged.

Configure the preview's exact `https://...workers.dev` origin (without a path or trailing slash) as an **Authorized JavaScript origin**. Google Identity Services popup mode needs no redirect URI. Use only basic identity scopes. If the consent application is in testing mode, add the named test account. Review any Google consent/Workspace restriction through legitimate account authorization. Never use fake credentials to claim a live test.

Google server-verification requirements: https://developers.google.com/identity/gsi/web/guides/verify-google-id-token

## 4. Wire only the new Worker

In `apps/worker/wrangler.jsonc`, keep name `rubaru-reg-preview`, no routes/bindings to the old service. Set:

- GOOGLE_CLIENT_ID: the isolated Web client ID.
- SCRIPT_C_URL: C's deployed `/exec` URL.
- STAGING_TEST_EMAILS: `ece25188@iiitkalyani.ac.in`.
- REGISTRATION_MODE: `staging` only after C and its private importer are ready.

Store the SAME shared key using the interactive command (do not put its value on the command line):

```sh
pnpm --filter @rubaru/worker exec wrangler secret put SCRIPT_C_SIGNING_SECRET
pnpm build
pnpm check:worker
pnpm --filter @rubaru/worker deploy:preview
```

The UI reads the public client ID from `/api/config`. Keep the website endpoint `/api`; never paste a Google URL into it. Script B is unchanged. `/api/availability` uses signed C reads of the same ledger instead of attempting to fetch B's HTML as JSON.

## 5. Genuine live acceptance

1. Check `/api/config` says staging; an unlisted account and all unauthenticated submissions must be refused.
2. Sign in as `ece25188@iiitkalyani.ac.in`. Use Second Year and the tester's **actual** registration number within 1401–1612; do not invent ownership. First Year must reject this account.
3. Submit without WhatsApp consent. Verify one 22-column row in WebsiteIntake with the normalized mandatory phone number preserved, WhatsApp consent NO, and blank optional group-consent version/timestamp, then one matching pending row in Registrations after private import. Sold remains unchanged.
4. Retry the identical request; there must still be one row. A new request ID with the same email, or another allowlisted account with the same number, must fail. Test concurrent requests and an interrupted response against the real deployment.
5. Only an authorized organizer may verify actual eligibility/payment. Do not mark a live ticket paid merely to test counts. For allocation and last-slot races use a separate disposable test ledger with deliberately labelled synthetic records; never production registrations. Compare canonical confirmed rows, Script B and native counters.
6. Verify 25/10 early-bird popup behavior and ₹639/₹839 regular continuation. Close staging after testing if it is no longer needed.

Public activation is blocked until the owner validates exact 2025/2026 email serial ranges, retires legacy intake, reviews test evidence and explicitly authorizes opening. None of these account steps is established by a local unit/browser test.
