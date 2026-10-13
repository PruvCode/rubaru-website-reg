# MAITRI registration: website forms + Apps Script + Sheets, offline payment

## Components

| Piece | Where | Runs as |
| --- | --- | --- |
| First Year and Second Year forms | Register page (`MaitriRegistration`, `YearForm`) | The student's browser, with Google sign-in |
| Registration endpoint `doPost` | `Registrations.gs` (web app) | Owner; verifies the student's Google ID token |
| Public counters `doGet` | Same web app | Owner; returns counts only |
| Ledger spreadsheet (separate test sheet first) | The spreadsheet the script is bound to | — |
| Reconciler `reconcileMaitri` (every 10 min) | `Registrations.gs` | Trigger owner |
| Organiser dashboard | `Admin.html`, opened from the sheet's MAITRI menu | The signed-in organiser |

The browser posts `text/plain` JSON (a "simple" CORS request, so no preflight, which Apps Script could not answer). The script checks the Google ID token with Google's `tokeninfo` endpoint (signature and expiry), the OAuth client ID, `email_verified`, the issuer and the @iiitkalyani.ac.in domain. The typed answers are re-validated on the server: the registration number must be in the year's range, terms and privacy must be accepted, and a WhatsApp number must be valid if consent is given. Each account may make 10 attempts per 10 minutes. Each request carries a client-generated submission ID, so a retried request is recorded once, and an account with an active registration gets its existing ID back.

The original Cloudflare Worker, D1, Razorpay and Cashfree code is not in this repository. No part of this system takes or starts a payment.

## Sheets

- **Registrations**: one row per website registration request (`Registration ID` such as `MAITRI-FY-0042`, year, submission ID, student details, ticket requested/assigned, amount, Status, Eligibility, Offline payment, Pass, WhatsApp consent/number/time/version, terms and privacy acceptance, confirmation time and organiser, notes, issues). Protected.
- **Allocations**: the inventory ledger. One row per confirmed pass; a cancellation fills `Cancelled at/by` (rows are never deleted). **SOLD counts come only from active rows here.** Protected.
- **Audit**: every submission, organiser action, reconciliation repair and pause/resume, with the actor and operation ID. Protected.
- **Students** (optional): a trusted organiser roster (registration number, institutional email, name, year). An exact match auto-approves eligibility; anything else stays for manual review.

No gateway IDs, secrets or credentials are stored. Old Cashfree/Razorpay columns are not needed for offline registrations.

## Status model

| Status | Meaning | Set by |
| --- | --- | --- |
| `SUBMITTED` | Recorded, not yet evaluated (only seen if evaluation failed mid-way) | Submission |
| `ELIGIBILITY_PENDING` | Needs an organiser to verify eligibility | Submission |
| `AWAITING_OFFLINE_PAYMENT` | Eligible; waiting for the offline payment | Roster match or “Approve eligibility” |
| `PAID_CONFIRMED` | Payment verified and a pass allocated (counted as SOLD) | “Confirm offline payment” |
| `WAITLISTED` | Year full when the request arrived, or an organiser waitlisted it | Submission or organiser |
| `REJECTED` | Wrong year’s registration number, non-college account, terms not accepted, or an organiser rejection (reason required) | Submission or organiser |
| `CANCELLED` | Withdrawn by an organiser (reason required); a confirmed pass returns to inventory | Organiser |

`Eligibility` (PENDING/APPROVED/REJECTED), `Offline payment` (AWAITING/VERIFIED) and `Pass` (NONE/CONFIRMED/CANCELLED) are kept as separate columns.

## Confirming an offline payment

The organiser verifies receipt through the authorised collection process (never a screenshot alone, never OTPs or UPI PINs), then presses **Confirm offline payment**. Under `LockService.getScriptLock()` the script:

1. checks the organiser is on the allowlist (`requireAdmin_`);
2. re-reads the sheets inside the lock;
3. requires eligibility APPROVED and either a prior “Mark payment verified” or the organiser’s tick that they verified the payment;
4. uses the student’s requested tier unless the organiser picks another and ticks that the student agreed (no silent upgrade from Early Bird to Regular);
5. refuses if the same email or registration number already holds an active pass;
6. refuses if that tier is full (`25/25`, `10/10`, `75/75`, `65/65`);
7. appends the Allocations row, then updates Registrations, then writes Audit;
8. clears the counter cache, so the website shows the new count within about 35 seconds.

A repeated click with the same operation ID returns the first result; a second confirmation of an already confirmed registration changes nothing.

## Sold-out behaviour

- **Website**: each card shows `X / N SOLD` and remaining passes. When Early Bird is sold out, Register opens the popup ("FIRST YEAR EARLY BIRD — SOLD OUT!" / "SECOND YEAR …") with **Continue with Regular Pass** (opens the same year's form with Regular selected and Early Bird disabled) and **Go back**. A full year shows "Sold out" and disables only that year.
- **Server**: new Early Bird requests are refused once Early Bird is sold out (the page then shows the same popup), and a full year, the deadline or a pause refuses all new requests.
- Requests made before a sell-out keep their requested tier; the organiser must ask the student before confirming Regular.

## Recovery

- **Failed or repeated submission**: nothing is half-written (the row is appended in one call under the lock); the page keeps the answers and the same submission ID, so a retry records exactly once.
- **Cut-off confirmation** (Allocations written, Registrations not): the pass stays reserved, so it can never be oversold; the row is not shown as confirmed until the reconciler repairs it (within 10 minutes, or **MAITRI → Reconcile now**).
- **Hand edits**: a row marked PAID_CONFIRMED without an allocation is reset to AWAITING_OFFLINE_PAYMENT with an issue note.

## Security and privacy

- The dashboard runs inside the spreadsheet as the signed-in organiser, so `Session.getActiveUser()` is their own Google account. Every server function checks it against `iiitkalyanifreshers@gmail.com` plus the `ADMIN_EMAILS` script property. Private helpers end in `_`, so `google.script.run` cannot call them.
- The public web app returns inventory counts only. Student data never leaves the spreadsheet through it.
- Student-entered text that starts with `=`, `+`, `-` or `@` is stored as text, never as a formula.
- **Anyone with edit access to the spreadsheet can edit the bound script.** Share it only with organisers. Ledger tabs are protected to the allowlist, but the spreadsheet owner and editors of the script remain trusted.
- WhatsApp numbers are kept only with consent (with time and wording version). Students can decline and still register; essential updates go by email.

## Limits of Google Sheets as a transaction store

- One script lock serialises all writes. That is fine for 175 passes and a handful of organisers, but each action waits for the one before it (the lock gives up after 30 s and asks the organiser to retry).
- Sheets has no multi-sheet transactions. Allocation-first ordering plus reconciliation keeps inventory safe, but Registrations can lag for up to 10 minutes after a failure.
- Manual edits bypass every check. Use the dashboard; hand edits are detected only where reconciliation can see them.
- Consumer Gmail quotas apply (for example 90 minutes of trigger runtime per day, and limits on simultaneous web-app executions). Counters are cached for 15 s and the site refreshes every 20 s with polling paused in hidden tabs. Watch the Apps Script **Executions** page during launch.
- Public counters can be up to about 35 s old (cache plus polling).

## Test coverage

| Spec check | How it is covered |
| --- | --- |
| 1–2 First/Second Year submissions, 6 separate tracking | Unit: the real `.gs` (`doPost`) against fake Sheets; browser: the on-page forms against an Apps Script stand-in |
| 3 invalid numbers, 4 college email (verified Google sign-in), 5 duplicates | Unit and browser |
| 7 endpoint, 8 sheet sync, 23 failure recovery | Unit: doPost, reconciler, cut-off write; browser: unreachable backend and retry |
| 9–10 counters, unchanged before confirmation | Unit and browser |
| 11–15 Early Bird 25/25 and 10/10, popups, Regular continuation, capacity | Unit and browser |
| 16–17 concurrent and duplicate confirmations | Unit (serialised lock model; real Google concurrency must be tried in the test sheet) |
| 18–19 WhatsApp consent and opt-out | Unit |
| 20–22 admin authentication, unauthorised access, data protection | Unit (allowlist), browser (dashboard refusal, escaped text) |
| 24 mobile, 25 existing pages and animations | Browser suite (pages, visual, director, life, lightbox, responsive) |
| 26 no online payment | Build guard (`scripts/check-publication.mjs`) and browser |
| 27 build, 28 secret scan | `pnpm build`, CI secret scan |
| 29–30 GitHub destination, original repository integrity | Checked during the migration (see the hand-over report) |

The real Google services were **not** called by these tests. Before launch, follow the live checklist in [GOOGLE-SETUP.md](GOOGLE-SETUP.md).
