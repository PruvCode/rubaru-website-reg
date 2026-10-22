/** Install only in private Script A. No web-app deployment or secret is required. */
var REGISTRATION_CONTROL_HEADERS = ['Timestamp', 'Action', 'Actor', 'Status', 'Deadline', 'Audience', 'Revision'];
var REGISTRATION_DEADLINE = '2026-10-23T23:59:00+05:30';
var TICKET_SALES_HEADERS = ['Timestamp', 'Action', 'Actor', 'Year', 'Early Bird Sales', 'Regular Sales', 'Revision'];

/** Owner-approved reopening through 23 October; leave a permanent deadline/opening audit. */
function extendRegistrationDeadline() {
  var actor = checkAdmin();
  return withLock(function () {
    var sheet = spreadsheet().getSheetByName('RegistrationControl');
    if (!sheet || sheet.getLastRow() < 2 || JSON.stringify(sheet.getRange(1, 1, 1, 7).getValues()[0]) !== JSON.stringify(REGISTRATION_CONTROL_HEADERS)) throw new Error('Invalid registration-control schema.');
    var row = sheet.getRange(sheet.getLastRow(), 1, 1, 7).getValues()[0];
    if (row[4] === REGISTRATION_DEADLINE) return getRegistrationControl();
    if (row[4] !== '2026-10-21T23:59:00+05:30' || ['OPEN', 'CLOSED'].indexOf(row[3]) < 0 || ['STAGING', 'PUBLIC'].indexOf(row[5]) < 0 || String(row[2]).toLowerCase() !== actor.toLowerCase() || !row[6] || !Number.isFinite(new Date(row[0]).getTime())) throw new Error('Unexpected previous registration-control state.');
    if (Date.now() >= Date.parse(REGISTRATION_DEADLINE)) throw new Error('The approved reopening deadline has passed.');
    sheet.appendRow([new Date(), 'DEADLINE_EXTENDED_AND_OPENED', actor, 'OPEN', REGISTRATION_DEADLINE, row[5], Utilities.getUuid()]);
    logAction('REGISTRATION_DEADLINE_EXTENDED_AND_OPENED', '', actor, row[4] + ' -> ' + REGISTRATION_DEADLINE + '; previous status: ' + row[3]);
    SpreadsheetApp.flush();
    return getRegistrationControl();
  });
}

/** Organizer-approved tier closure; never changes students, payments or global OPEN/CLOSE. */
function closeEarlyBirdSales() {
  var actor = checkAdmin();
  return withLock(function () {
    var sheet = ensureTab(spreadsheet(), 'TicketAvailability', TICKET_SALES_HEADERS);
    if (JSON.stringify(sheet.getRange(1, 1, 1, 7).getValues()[0]) !== JSON.stringify(TICKET_SALES_HEADERS)) throw new Error('Invalid tier-control schema.');
    var rows = sheet.getLastRow() > 1 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, 7).getValues() : [];
    ['FIRST', 'SECOND'].forEach(function (year) {
      var previous = rows.filter(function (r) { return r[3] === year; }).pop();
      if (!previous || previous[4] !== 'CLOSED') sheet.appendRow([new Date(), 'EARLY_BIRD_SALES_CLOSED', actor, year, 'CLOSED', previous ? previous[5] : 'OPEN', Utilities.getUuid()]);
    });
    if (!sheet.getProtections(SpreadsheetApp.ProtectionType.SHEET).length) {
      var protection = sheet.protect().setDescription('Private append-only ticket-sales audit');
      protection.setWarningOnly(false);
      var others = protection.getEditors().filter(function (u) { return u.getEmail().toLowerCase() !== CFG.admin; });
      if (others.length) protection.removeEditors(others);
      if (protection.canDomainEdit()) protection.setDomainEdit(false);
    }
    SpreadsheetApp.flush();
    return getRegistrationControl();
  });
}

function setupRegistrationControl() {
  var actor = checkAdmin();
  return withLock(function () {
    var sheet = ensureTab(spreadsheet(), 'RegistrationControl', REGISTRATION_CONTROL_HEADERS);
    if (sheet.getLastRow() === 1) {
      sheet.appendRow([new Date(), 'INITIALIZED', actor, 'CLOSED', REGISTRATION_DEADLINE, 'STAGING', Utilities.getUuid()]);
    }
    if (!sheet.getProtections(SpreadsheetApp.ProtectionType.SHEET).length) {
      var protection = sheet.protect().setDescription('Private administrator registration-control audit');
      protection.setWarningOnly(false);
      var others = protection.getEditors().filter(function (u) { return u.getEmail().toLowerCase() !== CFG.admin; });
      if (others.length) protection.removeEditors(others);
      if (protection.canDomainEdit()) protection.setDomainEdit(false);
    }
    return getRegistrationControl();
  });
}

/** One-time owner-approved launch configuration; daily OPEN/CLOSE stays in the panel. */
function configurePublicRegistrationControl() {
  var actor = checkAdmin();
  return withLock(function () {
    var current = getRegistrationControl();
    if (current.expired) throw new Error('The approved registration deadline has passed.');
    props().setProperty('MAITRI_PUBLIC_LAUNCH_APPROVED', 'true');
    spreadsheet().getSheetByName('RegistrationControl').appendRow([new Date(), 'PUBLIC_CONFIGURED', actor, 'CLOSED', REGISTRATION_DEADLINE, 'PUBLIC', Utilities.getUuid()]);
    SpreadsheetApp.flush();
    return getRegistrationControl();
  });
}

function ticketSalesSummary_() {
  var sheet = spreadsheet().getSheetByName('TicketAvailability');
  if (!sheet || sheet.getLastRow() < 3 || JSON.stringify(sheet.getRange(1, 1, 1, 7).getValues()[0]) !== JSON.stringify(TICKET_SALES_HEADERS)) return '';
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 7).getValues();
  return ['FIRST', 'SECOND'].map(function (year) {
    var row = rows.filter(function (r) { return r[3] === year; }).pop();
    return year + ' YEAR: Early Bird sales ' + (row ? row[4] : 'UNKNOWN') + ' · Regular sales ' + (row ? row[5] : 'UNKNOWN');
  }).join('\n');
}

function getRegistrationControl() {
  checkAdmin();
  var sheet = spreadsheet().getSheetByName('RegistrationControl');
  if (!sheet || sheet.getLastRow() < 2 || JSON.stringify(sheet.getRange(1, 1, 1, 7).getValues()[0]) !== JSON.stringify(REGISTRATION_CONTROL_HEADERS)) {
    throw new Error('Registration Control is not initialized or its schema changed.');
  }
  var row = sheet.getRange(sheet.getLastRow(), 1, 1, 7).getValues()[0];
  if (['OPEN', 'CLOSED'].indexOf(row[3]) < 0 || row[4] !== REGISTRATION_DEADLINE || ['STAGING', 'PUBLIC'].indexOf(row[5]) < 0 || !row[6]) throw new Error('Invalid registration-control state.');
  var expired = Date.now() >= Date.parse(REGISTRATION_DEADLINE);
  return { status: expired ? 'CLOSED' : row[3], changedAt: new Date(row[0]).toISOString(), changedBy: row[2], deadline: REGISTRATION_DEADLINE, audience: row[5], revision: row[6], expired: expired, ticketSales: ticketSalesSummary_() };
}

function setRegistrationControl(status, revision) {
  var actor = checkAdmin();
  if (['OPEN', 'CLOSED'].indexOf(status) < 0) throw new Error('Choose OPEN or CLOSED.');
  return withLock(function () {
    var current = getRegistrationControl();
    if (!revision || revision !== current.revision) throw new Error('Another administrator changed the status. Refresh and review it first.');
    if (status === 'OPEN' && current.expired) {
      logAction('REGISTRATION_OPEN_REFUSED', '', actor, 'Official deadline has passed.');
      throw new Error('The 23 October 2026, 11:59 PM IST deadline has passed. A newly approved deadline must be configured before reopening.');
    }
    if (status === 'OPEN' && current.audience === 'PUBLIC' && props().getProperty('MAITRI_PUBLIC_LAUNCH_APPROVED') !== 'true') {
      logAction('REGISTRATION_OPEN_REFUSED', '', actor, 'Public launch prerequisites not approved.');
      throw new Error('Public launch is blocked until institutional email eligibility and launch prerequisites are approved and configured.');
    }
    spreadsheet().getSheetByName('RegistrationControl').appendRow([new Date(), status === 'OPEN' ? 'OPENED' : 'CLOSED', actor, status, REGISTRATION_DEADLINE, current.audience, Utilities.getUuid()]);
    SpreadsheetApp.flush();
    // This append-only protected sheet is the permanent audit and authoritative state together.
    return getRegistrationControl();
  });
}

function viewRegistrationControl() {
  checkAdmin();
  showRegistrationControlPanel('');
}

function showRegistrationControlPanel(dashboard) {
  checkAdmin();
  var html = HtmlService.createHtmlOutput(`<!doctype html><html><head><base target="_top"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
  body{font:15px system-ui,sans-serif;color:#17211c;padding:20px;margin:0;background:#faf8f1}h1{font-size:23px}button{font:inherit;padding:12px;margin:5px 8px 5px 0;cursor:pointer;border:1px solid #17211c;border-radius:5px;background:white}button:disabled{opacity:.5;cursor:wait}#status{font-weight:bold;font-size:25px}#message{white-space:pre-wrap;min-height:24px}pre{white-space:pre-wrap;font:inherit;border-top:1px solid #ccc;padding-top:15px}.error{color:#a32424}small{display:block;margin:10px 0;line-height:1.5}
  </style></head><body><h1>Registration Control</h1><p>Current status: <span id="status">Loading…</span></p><small id="details"></small><small id="audience"></small><small id="tiers"></small><button id="open" disabled onclick="change('OPEN')">OPEN REGISTRATIONS</button><button id="close" disabled onclick="change('CLOSED')">CLOSE REGISTRATIONS</button><button onclick="load()">Refresh status</button><div id="confirmation" hidden><p id="question"></p><button id="confirm" onclick="saveChange()">Confirm change</button><button onclick="cancelChange()">Cancel</button></div><p id="message" role="status" aria-live="polite"></p><small>Deadline: 23 October 2026, 11:59 PM IST. Closing affects new website registrations only. Existing records and authorized offline-payment verification continue. Permanent change history: the protected RegistrationControl tab.</small><pre id="dashboard"></pre><script>
  let state,pending; const el=id=>document.getElementById(id); const busy=value=>{el('open').disabled=value||!!state?.expired;el('close').disabled=value;};
  function render(value){state=value;el('status').textContent=value.status;el('details').textContent='Last changed by '+value.changedBy+' — '+new Date(value.changedAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'});el('audience').textContent=value.audience==='STAGING'?'Preview testing only — the named Google account allowlist remains enforced.':'Public audience — all verified eligibility and capacity rules remain enforced.';el('tiers').textContent=value.ticketSales||'Ticket-sales policy not configured.';busy(false);}
  function failed(error){el('message').className='error';el('message').textContent=error.message||'The change failed. Refresh status before retrying.';busy(false);}
  function cancelChange(){pending=undefined;el('confirmation').hidden=true;busy(false);}
  function load(){cancelChange();busy(true);google.script.run.withSuccessHandler(render).withFailureHandler(failed).getRegistrationControl();}
  function change(status){if(!state)return;pending={status,revision:state.revision};busy(true);el('message').textContent='';el('question').textContent=(status==='OPEN'?'Open':'Close')+' registrations for '+state.audience.toLowerCase()+'?';el('confirmation').hidden=false;el('confirm').focus();}
  function saveChange(){if(!pending)return;const requested=pending;pending=undefined;el('confirmation').hidden=true;el('message').className='';el('message').textContent='Saving…';google.script.run.withSuccessHandler(value=>{render(value);el('message').textContent='Registrations are now '+value.status+'. The change is recorded in the permanent audit.';}).withFailureHandler(failed).setRegistrationControl(requested.status,requested.revision);}
  el('dashboard').textContent=${JSON.stringify(String(dashboard || '')).replace(/</g, '\\u003c')};load();
  </script></body></html>`).setWidth(640).setHeight(680);
  SpreadsheetApp.getUi().showModalDialog(html, 'RUBARU: MAITRI — Private Administration');
}
