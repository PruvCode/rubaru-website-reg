/** Add ONLY to the existing private Script A project as a new file "PrivateImport". Never deploy Script A as a web app.
 * Uses Script A's existing helpers: checkAdmin, withLock, spreadsheet, registrations, records, HEADERS,
 * validNumber, validEmail, safeText and logAction.
 * WebsiteIntake is append-only and written by Script C. Only this importer (under A's own lock) writes
 * website rows into Registrations, so A's lock is the single lock for the canonical ledger.
 */
var WEBSITE_IMPORT_ADMIN = 'iiitkalyanifreshers@gmail.com';

/** Menu / manual run: the signed-in organiser must pass Script A's checkAdmin(). */
function importWebsiteRequests() {
  return importWebsiteRequestsAs_(checkAdmin());
}

/**
 * Time-driven trigger entry. Triggers have no UI and may have no "active user", so instead of
 * checkAdmin() it requires the trigger to run as the admin account (the effective user).
 */
function importWebsiteRequestsScheduled() {
  var runner = String(Session.getEffectiveUser().getEmail() || '').toLowerCase();
  if (runner !== WEBSITE_IMPORT_ADMIN) throw new Error('Website import must run as ' + WEBSITE_IMPORT_ADMIN);
  return importWebsiteRequestsAs_(runner + ' (scheduled)');
}

function importWebsiteRequestsAs_(actor) {
  return withLock(function () {
    var book = spreadsheet();
    var source = book.getSheetByName('WebsiteIntake');
    var target = registrations();
    [source, target].forEach(function (sheet) {
      if (!sheet || sheet.getLastColumn() !== HEADERS.length ||
          JSON.stringify(sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0]) !== JSON.stringify(HEADERS))
        throw new Error('Website intake schema mismatch. No records imported.');
    });
    var pending = source.getLastRow() > 1 ? source.getRange(2, 1, source.getLastRow() - 1, HEADERS.length).getValues() : [];
    var all = records();
    var audit = book.getSheetByName('Audit');
    var logged = audit.getLastRow() > 1 ? audit.getRange(2, 1, audit.getLastRow() - 1, 5).getValues() : [];
    var once = function (action, id, details) {
      // Each problem is reported to the organisers once, not every minute.
      if (logged.some(function (row) { return row[1] === action && row[2] === id; })) return;
      logAction(action, id, actor, details);
      logged.push(['', action, id]);
    };
    var imported = 0;
    pending.forEach(function (r) {
      var id = String(r[0]);
      var existing = all.filter(function (row) { return String(row[1]) === String(r[1]); })[0];
      if (existing) {
        if (String(existing[0]) !== id || String(existing[4]) !== String(r[4]))
          once('WEBSITE_IMPORT_CONFLICT', id, 'Request ID already used by another registration. Not imported.');
        return; // Already imported.
      }
      var valid = /^MAI-[A-Z0-9]{12}$/.test(id) && /^WEB-[A-Za-z0-9-]{16,64}$/.test(String(r[1])) &&
        validNumber(r[2], r[5]) && validEmail(r[4]) && ['EARLY', 'REGULAR'].indexOf(r[11]) >= 0 &&
        r[12] === '' && r[13] === '' && r[14] === 'PENDING_REVIEW' && r[15] === 'NOT_VERIFIED' && r[16] === 'SUBMITTED' &&
        /^\+91[6-9]\d{9}$/.test(String(r[9]).replace(/^'/, '')) && ['YES', 'NO'].indexOf(r[10]) >= 0;
      if (!valid) return once('WEBSITE_IMPORT_INVALID', id, 'Website intake row failed validation. Not imported; review WebsiteIntake.');
      // The authoritative duplicate check runs under A's lock, with eligibility and payment operations.
      var duplicate = all.some(function (row) {
        return String(row[0]) === id ||
          String(row[4]).trim().toLowerCase() === String(r[4]).trim().toLowerCase() ||
          String(row[5]).trim() === String(r[5]).trim();
      });
      if (duplicate) return once('WEBSITE_IMPORT_CONFLICT', id, 'Email or registration number already registered. Resolve privately; no duplicate imported.');
      target.appendRow(r.map(function (value) { return typeof value === 'string' ? safeText(value) : value; }));
      SpreadsheetApp.flush();
      all.push(r);
      imported++;
      logAction('WEBSITE_IMPORTED', id, actor, 'Native website; eligibility and payment remain pending.');
      logged.push(['', 'WEBSITE_IMPORTED', id]);
    });
    // Repair the audit trail if an earlier run stopped right after the canonical append.
    pending.forEach(function (r) {
      var inLedger = all.some(function (row) { return String(row[0]) === String(r[0]) && String(row[1]) === String(r[1]); });
      if (inLedger) once('WEBSITE_IMPORTED', String(r[0]), 'Recovered import audit. Eligibility/payment unchanged.');
    });
    return { imported: imported };
  });
}

/** Run once from the editor as iiitkalyanifreshers@gmail.com: imports every minute as that account. */
function installWebsiteImportTrigger() {
  checkAdmin();
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    // Replace an earlier trigger that pointed at the interactive entry point.
    if (trigger.getHandlerFunction() === 'importWebsiteRequests') ScriptApp.deleteTrigger(trigger);
  });
  if (!ScriptApp.getProjectTriggers().some(function (trigger) { return trigger.getHandlerFunction() === 'importWebsiteRequestsScheduled'; }))
    ScriptApp.newTrigger('importWebsiteRequestsScheduled').timeBased().everyMinutes(1).create();
}
