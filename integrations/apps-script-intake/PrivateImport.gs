/** Add ONLY to the existing private Script A project. Never deploy Script A as a web app.
 * Uses Script A's observed checkAdmin, withLock, spreadsheet, records and logAction helpers.
 * WebsiteIntake is append-only and owned by C. Registrations/Audit remain owned by A.
 */
function importWebsiteRequests() {
  const actor = checkAdmin();
  return withLock(() => {
    const book = spreadsheet();
    const source = book.getSheetByName('WebsiteIntake');
    const target = registrations();
    for (const sheet of [source, target]) {
      if (!sheet || sheet.getLastColumn() !== HEADERS.length ||
          JSON.stringify(sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0]) !== JSON.stringify(HEADERS)) {
        throw new Error('Website intake schema mismatch. No records imported.');
      }
    }
    const pending = source.getLastRow() > 1 ? source.getRange(2, 1, source.getLastRow() - 1, HEADERS.length).getValues() : [];
    const all = records();
    let imported = 0;
    for (const r of pending) {
      const existing = all.find(row => String(row[1]) === String(r[1]));
      if (existing) {
        if (String(existing[0]) !== String(r[0]) || String(existing[4]) !== String(r[4])) throw new Error('Intake identity conflict');
        continue;
      }
      if (!/^MAI-[A-Z0-9]{12}$/.test(String(r[0])) || !/^WEB-[A-Za-z0-9-]{16,64}$/.test(String(r[1])) ||
          !validNumber(r[2], r[5]) || !validEmail(r[4]) || !['EARLY', 'REGULAR'].includes(r[11]) ||
          r[12] !== '' || r[13] !== '' || r[14] !== 'PENDING_REVIEW' || r[15] !== 'NOT_VERIFIED' || r[16] !== 'SUBMITTED' ||
          !['YES', 'NO'].includes(r[10]) || (r[10] === 'NO' && r[9] !== '')) throw new Error('Invalid website intake row');
      // This authoritative duplicate check shares A's lock with eligibility/payment operations.
      if (all.some(row => String(row[0]) === String(r[0]) || String(row[4]).trim().toLowerCase() === String(r[4]).trim().toLowerCase() || String(row[5]).trim() === String(r[5]).trim())) {
        const audit = book.getSheetByName('Audit');
        const entries = audit.getLastRow() > 1 ? audit.getRange(2, 1, audit.getLastRow() - 1, 5).getValues() : [];
        if (!entries.some(row => row[1] === 'WEBSITE_IMPORT_CONFLICT' && row[2] === r[0]))
          logAction('WEBSITE_IMPORT_CONFLICT', r[0], actor, 'Email or number already registered. Resolve privately; no duplicate imported.');
        continue;
      }
      const row = r.map(value => typeof value === 'string' ? safeText(value) : value);
      target.appendRow(row);
      SpreadsheetApp.flush();
      all.push(r);
      imported++;
      logAction('WEBSITE_IMPORTED', r[0], actor, 'Native website; eligibility and payment remain pending.');
    }
    // Repair audit records if an earlier execution stopped after the canonical append.
    const audit = book.getSheetByName('Audit');
    const entries = audit.getLastRow() > 1 ? audit.getRange(2, 1, audit.getLastRow() - 1, 5).getValues() : [];
    for (const r of pending) {
      if (all.some(row => row[0] === r[0] && row[1] === r[1]) && !entries.some(row => row[1] === 'WEBSITE_IMPORTED' && row[2] === r[0]))
        logAction('WEBSITE_IMPORTED', r[0], actor, 'Recovered import audit. Eligibility/payment unchanged.');
    }
    return { imported };
  });
}

function installWebsiteImportTrigger() {
  checkAdmin();
  if (!ScriptApp.getProjectTriggers().some(trigger => trigger.getHandlerFunction() === 'importWebsiteRequests'))
    ScriptApp.newTrigger('importWebsiteRequests').timeBased().everyMinutes(1).create();
}
