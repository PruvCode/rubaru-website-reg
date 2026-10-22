# Private registration control and production cutover

The private Script A dashboard owns registration status. A protected append-only `RegistrationControl` tab contains Timestamp, Action, Actor, Status, Deadline, Audience and Revision. Each successful change is both the current state and a permanent audit entry. Only `checkAdmin()` allowlisted administrators may read the panel or change status. Stale revisions are refused; failed reopen attempts after the deadline are recorded in the existing Audit tab.

## Early Bird sales closure

The organizer ended both Early Bird tier sales on 14 October 2026. Private A's `closeEarlyBirdSales` records this in a protected append-only `TicketAvailability` tab: Timestamp, Action, Actor, Year, Early Bird Sales, Regular Sales, Revision. It closes Early Bird for FIRST and SECOND, retains the existing Regular policy and does not change global OPEN/CLOSE or any registration/payment row. The dashboard displays the independent tier policy. Global OPEN never changes it.

Install the reviewed `Inventory.gs` helper by replacing only A's existing `getInventory` function inside Code.gs; do not create duplicate function definitions. It normalizes enum whitespace for existing confirmed ledger values, preserving payment-confirmation capacity checks. Script C independently normalizes year/tier/eligibility/payment/registration enum reads: trailing spaces must not make genuine confirmations disappear or invalidate all aggregate counts. Actual inconsistent states still fail closed.

Script C reads tier policy fresh immediately before accepting a new row, after accepted-request replay handling, independently of its 15-second count cache. Missing/malformed policy refuses writes. Closed Early Bird returns EARLY_SOLD_OUT, which the Worker relays with the correct Regular price. Existing accepted requests keep their IDs; no records, amounts or sold counts are altered to close tier sales. Private payment confirmation remains under A's existing capacity lock.

The public availability response separates each tier's genuine sold/remaining counts from its `salesOpen` boolean. Early Bird can therefore display SOLD OUT while showing a truthful count below capacity. The production UI defaults both years to Regular and permanently disables Early Bird, including during count outages; fixtures retain the prior policy solely to exercise stale-tab recovery. Regular controls require healthy verified availability and the global open state. Never fabricate counts or report Regular as open while global state is closed.

Production configuration completed 14 October 2026 after the owner confirmed email prefixes `ece`, `cse`, `cscy`, `csai`, SECOND batch 25 serials 001–212 and FIRST batch 26 serials 001–202. The same rule is enforced independently in the Worker and Script C. One-time `configurePublicRegistrationControl` in private A records PUBLIC_CONFIGURED with CLOSED state and launch approval; owner-only `configureProductionIntake` enables C's public eligibility policy. The production Worker's deployment policy is open, allowing the shared state to govern actual acceptance. These deployment policies are configured once: normal OPEN/CLOSE requires no redeployment or environment edits. Preview continues to require its named-account policy and fails closed against PUBLIC shared state. Public OPEN still requires the owner's separate authorization.

The approved main-domain cutover is complete: apex now targets rubaru-reg-production. The existing zone redirect ruleset a7ea949163ea44d29368e25174f18f86 already sends www to HTTPS apex with path/query preserved, so www DNS and rules were retained unchanged. All 22 live pages and 29 assets passed HTTPS smoke checks. Rollback restores only the apex service to rubaru with override_existing_origin:true; preserve the existing www redirect and all sheet data.

Install `RegistrationControl.gs` as a separate file in the existing private Script A project. Add `.addItem("Registration Control", "viewRegistrationControl")` to its existing MAITRI Admin menu. In `viewDashboard()`, replace only `SpreadsheetApp.getUi().alert(dashboard.join("\n"));` with `showRegistrationControlPanel(dashboard.join("\n"));`. Keep all eligibility, importer, offline-payment and inventory helpers intact. Run `setupRegistrationControl` once as the administrator; it creates CLOSED/STAGING state and protects its audit tab. Do not deploy A publicly.

Worker `REGISTRATION_MODE` and C's `REGISTRATION_MODE` are deployment safety policies, configured once. For preview they are `staging`; for public production they can become `open` only after the validated eligibility rules and explicit launch approval are configured. The buttons then open/close the shared status without any deployment or environment-variable edit. The production preparation config defaults to `closed` and cannot open accidentally. A PUBLIC Open also requires the one-time `MAITRI_PUBLIC_LAUNCH_APPROVED=true` launch prerequisite in private A; it never bypasses Worker/C eligibility validation.

Every new C registration checks fresh shared state while holding its intake lock, before acceptance. No cached counts authorize writes. Closing returns after the state append is flushed: subsequent acceptance checks refuse submissions. Requests already accepted before that point may finish. Existing records, imports and authorized offline payment verification are independent. Counts may be cached for 15 seconds, but the attached control status is read fresh. The Worker reads signed control state for `/api/config` and live availability; failures close registration. State cannot be changed through the public C or Worker APIs.

The deadline is **20 October 2026, 11:59 PM IST** (`2026-10-20T23:59:00+05:30`). A refuses Open at/after it, and C independently refuses new writes. A new deadline requires explicit organizer approval and consistent reconfiguration of the authoritative rules; the panel cannot override it.

## Production preparation

Separate Worker: `rubaru-reg-production`, no R2/D1/KV or original-site bindings. Build the entire site using `pnpm build:production`; it emits `apps/web/dist-production` with canonical origin `https://rubaruiiitkalyani.live` and runs the publication guard. Validate packaging with the production Wrangler config and `node scripts/check-worker.mjs --production`. Keep the main domain unattached until final cutover approval.

Use a separate production Google Web client with the exact apex origin and isolated production workers.dev origin, basic identity only. Store the HMAC credential directly into the new encrypted Worker secret; never copy original payment credentials. Verify OAuth, signed counts, closed forms, all public pages, private admin handoff, actual galleries/teasers, deadline and security headers on the separate production Worker before approval. Retain the real pending staging registration; do not mark it paid for testing or silently delete it.

## Preserved original target and rollback plan

Read-only baseline captured on 14 October 2026:

- Account: `874e8152f5eb4e5820ef4cdb1c17a694`.
- Zone: `8bbbb07284e183722c3150de0520b217`.
- Apex custom domain currently targets `rubaru`, domain ID `4f14680371438657e94a2aa622fe485fe7b90bee`.
- Original active version: `55ddcda5-6205-4561-91d3-c50e48c197ca` at 100%, deployment `bfe7e11d-548a-4e17-98df-af290338a215`.
- Original Worker, its encrypted credentials, database and assets remain deployed and untouched as the rollback target. Local configuration/deployment and DNS snapshots are saved outside the repository in the task outputs; secret values are not exported.
- `www` is a proxied CNAME to the apex. The apex AAAA `100::` is Cloudflare-managed for the custom domain; do not edit it manually.

Before requesting final cutover approval, re-read the apex mapping and original version and reject any unexpected drift. Validate that the candidate Worker is healthy and CLOSED, and review the live evidence. Do not merge or deploy any Cashfree implementation into it.

After explicit approval only: use Cloudflare's Workers Custom Domains API to assign the apex to `rubaru-reg-production`; add the www custom domain to the same Worker so its tested 308 redirect reaches the HTTPS apex. Preserve certificate management and existing DNS records. Then verify apex/www HTTPS, redirects, entire-site navigation, assets, closed registration, signed counters and administrator controls from the real domain. Record the final mapping/version IDs and actual smoke-test results.

Rollback after cutover, if smoke tests fail: keep shared registration state CLOSED, restore the apex custom-domain service to `rubaru` using the preserved zone/hostname mapping, and remove only a newly added www Worker mapping if it did not exist before cutover. Leave the original deployment/version, D1 and secrets intact. Verify the original homepage, HTTPS and www behavior. Do not redeploy stale code, reset registration sheets or lose submissions. A real cutover/rollback rehearsal on the main domain is deliberately not performed before the owner's approval; readiness checks do not constitute a live rollback test.

## 20 October 2026: availability and pending eligibility

Public inventory counts verified offline payment reservations in PAID_CONFIRMED, consistently with private Script A inventory. A reservation continues to consume capacity while its eligibility is blank, pending or separately under review. The aggregate does not approve eligibility or issue a pass. Removing a reservation requires the authorized registration-status workflow; changing eligibility alone must not free a paid reserved seat.

Previously Script C threw for every confirmed row whose eligibility was not APPROVED. Eleven such records caused all four public counters to fail even though the private inventory was healthy. Version 5 removes that unrelated aggregate eligibility prerequisite without modifying any student data. Invalid year/tier or unverified payment on a confirmed row still fails closed. Authentication, signed requests, tier closure, global administrator control and the 20 October 23:59 IST deadline are unchanged. Tests cover pending/blank/rejected eligibility without ledger mutation, explicit reservation cancellation, and automatic production-page recovery after an outage.

For an unavailable endpoint, first distinguish /api/config from /api/availability. Inspect only the non-identifying year/tier/payment/registration-state fields before considering data changes. Do not mass-approve eligibility, fabricate sales or clear capacity to hide a data mismatch. An external Google outage can still cause temporary unavailability; the visible page retries after 20 seconds and on focus/visibility restoration.

## Approved extension — 20 October 2026

The owner explicitly extended registration to **21 October 2026, 23:59 IST** (2026-10-21T18:29:00Z). This supersedes earlier deadline references above. Update config/maitri.json, Script C INTAKE, private A REGISTRATION_DEADLINE, event closesAt/display content and deadline messages together. Private A's owner-only extendRegistrationDeadline validates the previous approved 20 October state, appends DEADLINE_EXTENDED under the shared lock and preserves stored status/audience. Repeat execution is idempotent. It does not reopen Early Bird or modify any student/payment row. The shared control ledger must carry the same new deadline as both backends.

Script C version6 and the new production Worker/assets enforce this extension. Rolling back either backend to the old deadline will cause a control mismatch/closure; preserve the approved new deadline on rollback. Local unit and browser deadline tests cover the new boundary and state-preserving migration. No live student submission is needed to verify this configuration change.

## Owner-approved reopening — 23 October 2026

The owner explicitly requested reopening through **Friday, 23 October 2026, 23:59 IST**. This supersedes the previous 21 October cutoff. The private migration now validates the previous 21 October control record and appends DEADLINE_EXTENDED_AND_OPENED with status OPEN, actor and revision. It refuses unauthorized execution and execution after the new deadline; repeated execution does not overwrite subsequent administrator changes. Early Bird remains closed and all prices, capacities, eligibility, identity and offline-payment rules remain unchanged.

Both backend constants and the shared control ledger must use 2026-10-23T23:59:00+05:30 before public acceptance resumes. Never disable the deadline-match guard to bridge rollout. Update the existing signed Script C endpoint to the reviewed code and verify live /api/config, /api/availability and the actual registration page. A tested Worker/frontend alone is not proof of reopening if Script C still runs the prior deadline.
