# One-time Google setup (organiser account required)

Students register **on the website**. The site sends each request to a Google Apps Script web app, which verifies the student's Google sign-in and writes the row to a private Google Sheet. Do this first with a **new test spreadsheet**. Do not touch the existing "Maitri forms" spreadsheet or its Apps Script deployment.

You will end up with three values for the website: the **web app `/exec` URL**, the **Google sign-in client ID**, and (optionally) the **spreadsheet URL** for the organiser link.

## 1. Google sign-in client ID (Google Cloud console)

1. Go to https://console.cloud.google.com/ while signed in as **iiitkalyanifreshers@gmail.com**, and create or choose a project (for example "RUBARU").
2. **APIs & Services → OAuth consent screen**: choose External; app name `RUBARU`; support email `iiitkalyanifreshers@gmail.com`. The site only asks for the basic `openid`, `email` and `profile` scopes, which do not need Google verification.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID → Web application.**
4. **Authorized JavaScript origins**: add every origin the site will run on, for example:
   - `http://localhost:4321` (local preview);
   - the preview host you approve;
   - the final domain.

   No redirect URIs are needed.
5. Copy the **Client ID** (it ends in `.apps.googleusercontent.com`). It is public; it is not a secret.

## 2. Spreadsheet and script

1. Create a blank spreadsheet named `MAITRI registrations — TEST`.
2. **Extensions → Apps Script.** In the editor:
   - **Project Settings** → tick **Show "appsscript.json" manifest file in editor**, then replace `appsscript.json` with `integrations/google-apps-script/appsscript.json`.
   - Delete `Code.gs`. Add script files `Config`, `Registrations`, `Admin` and `Setup`, and paste the matching `.gs` files.
   - Add an HTML file named `Admin` and paste `Admin.html`. Save.

   Alternative with clasp: `npx @google/clasp login`, then `npx @google/clasp clone <script id> --rootDir integrations/google-apps-script` and `npx @google/clasp push`.
3. **Project Settings → Script properties**:
   - `GOOGLE_CLIENT_ID` = the client ID from step 1 (**required**; without it every registration is refused).
   - `ADMIN_EMAILS` = other organisers' Google addresses, comma-separated (optional).
4. Reload the spreadsheet. Choose **MAITRI → Set up or repair** and authorise. Because it is your own unpublished script, Google shows "Google hasn't verified this app": choose **Advanced → Go to … (unsafe)**, check the scopes (Sheets, external requests for sign-in verification, triggers, dialogs, your email) and allow. Setup creates the `Registrations`, `Allocations`, `Audit` and `Students` tabs, protects the ledgers and adds the 10-minute reconciliation trigger.

## 3. Publish the web app

1. **Deploy → New deployment → Select type: Web app.** Execute as: **Me**. Who has access: **Anyone**. Deploy.
2. Copy the **Web app URL** ending in `/exec`. GET returns public pass counts; POST accepts registrations.
3. After any later code change, use **Deploy → Manage deployments → Edit (pencil) → Version: New version**, which keeps the same URL. A "New deployment" would create a different URL.
4. Check it:

   ```bash
   curl -sL "https://script.google.com/macros/s/…/exec"
   ```

   It must print JSON with only `ok`, `event`, `updatedAt`, `deadline` and `years`.

   ```bash
   curl -sL -D - -o /dev/null "https://script.google.com/macros/s/…/exec" | grep -i access-control-allow-origin
   ```

   It must print `access-control-allow-origin: *`.

## 4. Organiser access

Share the spreadsheet as **Editor** only with organisers listed in `ADMIN_EMAILS`; anyone with edit access can change the script. Each organiser opens **MAITRI → Open admin dashboard** once and authorises.

## 5. Connect the website

In `apps/web/src/content/events/freshers-party.json` → `registration`, set:

- `endpoint`: the `/exec` URL;
- `googleClientId`: the client ID;
- `adminUrl` (optional): the spreadsheet URL.

Then rebuild (`pnpm build`). Until both `endpoint` and `googleClientId` are set, the site shows "Opening soon" and no Register button works.

## 6. Live checks in the test spreadsheet (synthetic data)

1. Register as a First Year student with a college account and number 1700. The page shows `MAITRI-FY-0001` and the confirmation message; the row appears in `Registrations` as ELIGIBILITY_PENDING; the counters stay at 0.
2. Try a personal Gmail account: refused. Try 1500 in the First Year form: refused.
3. Register again with the same account: the page shows your existing ID.
4. In the dashboard, approve and confirm with **I verified this student's offline payment** ticked. The website counter moves within about 35 s.
5. To test sell-outs quickly, temporarily set Early Bird capacity to 1 in the **test copy** of `Config.gs` (then Manage deployments → New version), confirm one pass, and check the popup and the refusal of new Early Bird requests. Restore 25 and 10 afterwards.
6. Two organisers press Confirm on the last seat at the same moment: exactly one succeeds.
7. **MAITRI → Pause registration**: the website shows "Registration closed" and submissions are refused. **Resume** reopens.
8. Watch **Executions** in the Apps Script editor for errors.

## 7. Going live

Create a fresh production spreadsheet and repeat steps 2–5, so no test rows carry over. Add the final domain to the OAuth client's authorised origins. Re-check the deadline (`MAITRI.deadline` in `Config.gs`: Friday, 23 October 2026, 11:59 PM IST) with the organisers.
