/**
 * One-time setup (safe to re-run): ledger tabs, sheet protection and the reconciliation trigger.
 * Run it from the MAITRI menu, signed in as the account that will own the web app and trigger.
 */
function setupMaitri() {
  var actor = requireAdmin_();
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var props = PropertiesService.getScriptProperties();
  props.setProperty('SHEET_ID', book.getId());
  tab_(book, TABS.registrations, REG_COLUMNS);
  tab_(book, TABS.allocations, ALLOCATION_COLUMNS);
  tab_(book, TABS.audit, AUDIT_COLUMNS);
  tab_(book, TABS.students, STUDENT_COLUMNS);
  protect_(book);
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'reconcileMaitri') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('reconcileMaitri').timeBased().everyMinutes(10).create();
  reconcileMaitri();
  audit_(book, actor, 'SETUP', '', 'Tabs, protection and reconciliation trigger configured');
  var missing = props.getProperty('GOOGLE_CLIENT_ID') ? '' : '\n\nSet the GOOGLE_CLIENT_ID script property (the website’s Google sign-in client ID) before opening registration.';
  var message =
    'MAITRI is set up.' +
    missing +
    '\n\nNext: Deploy → New deployment → Web app (execute as me, anyone). The /exec URL is the website’s registration endpoint.';
  console.log(message);
  try {
    SpreadsheetApp.getUi().alert(message);
  } catch (err) {
    // Run from the script editor: the message is in the execution log.
  }
}

/** Ledger tabs are editable only by the owner and the organiser allowlist; the script writes as them. */
function protect_(book) {
  [TABS.registrations, TABS.allocations, TABS.audit].forEach(function (name) {
    var sheet = book.getSheetByName(name);
    var existing = sheet.getProtections(SpreadsheetApp.ProtectionType.SHEET);
    var protection = existing.length ? existing[0] : sheet.protect();
    protection.setDescription('Managed by the MAITRI script. Use MAITRI → Open admin dashboard.');
    protection.removeEditors(protection.getEditors());
    protection.addEditors(admins_());
    if (protection.canDomainEdit()) protection.setDomainEdit(false);
  });
}
