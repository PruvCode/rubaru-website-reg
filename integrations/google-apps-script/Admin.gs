/**
 * Organiser dashboard. It opens from the spreadsheet's MAITRI menu and runs as the signed-in
 * organiser, so Session.getActiveUser() is their own verified Google account. Every server
 * function below checks that account against the organiser allowlist before touching data.
 * Functions ending in "_" are private: google.script.run cannot call them.
 */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('MAITRI')
    .addItem('Open admin dashboard', 'openAdminDashboard')
    .addItem('Reconcile now', 'reconcileNow')
    .addSeparator()
    .addItem('Pause registration', 'pauseRegistration')
    .addItem('Resume registration', 'resumeRegistration')
    .addSeparator()
    .addItem('Set up or repair', 'setupMaitri')
    .addToUi();
}

function admins_() {
  var extra = PropertiesService.getScriptProperties().getProperty('ADMIN_EMAILS') || '';
  return [MAITRI.primaryAdmin]
    .concat(extra.split(','))
    .map(function (e) {
      return e.trim().toLowerCase();
    })
    .filter(String);
}
function requireAdmin_() {
  var email = String(Session.getActiveUser().getEmail() || '').toLowerCase();
  if (!email || admins_().indexOf(email) < 0)
    throw new Error('Not authorized. Sign in with an organiser Google account listed by the primary administrator.');
  return email;
}

function openAdminDashboard() {
  requireAdmin_();
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutputFromFile('Admin').setWidth(1400).setHeight(880), 'MAITRI · Registrations');
}
function reconcileNow() {
  requireAdmin_();
  var result = reconcileMaitri();
  SpreadsheetApp.getUi().alert('Reconciled: ' + result.ingested + ' missing responses recorded, ' + result.fixed + ' rows repaired.');
}
function setPaused_(paused) {
  var actor = requireAdmin_();
  withLock_(function () {
    var book = book_();
    PropertiesService.getScriptProperties().setProperty('REGISTRATION_PAUSED', paused ? 'true' : 'false');
    audit_(book, actor, paused ? 'PAUSED' : 'RESUMED', '', '');
    clearCounts_();
  });
}
function pauseRegistration() {
  setPaused_(true);
}
function resumeRegistration() {
  setPaused_(false);
}

function iso_(value) {
  return value instanceof Date ? value.toISOString() : String(value || '');
}
function toClient_(r) {
  return {
    id: r['Registration ID'],
    year: r['Academic year'],
    name: r['Full name'],
    email: r['Verified email'],
    number: String(r['Registration number']),
    branch: r.Branch,
    food: r['Food preference'],
    residence: r.Residence,
    requested: r['Ticket requested'],
    assigned: r['Ticket assigned'],
    amount: r['Amount (₹)'],
    status: r.Status,
    eligibility: r.Eligibility,
    payment: r['Offline payment'],
    pass: r.Pass,
    whatsapp: r['WhatsApp group consent'],
    phone: r['WhatsApp number'],
    submittedAt: iso_(r['Submitted at']),
    confirmedAt: iso_(r['Confirmed at']),
    confirmedBy: r['Confirmed by'],
    notes: r.Notes,
    issues: r.Issues,
  };
}
function stats_(rows) {
  var by = function (test) {
    return rows.filter(test).length;
  };
  return {
    submitted: rows.length,
    confirmed: by(function (r) {
      return r.Status === STATUS.PAID_CONFIRMED;
    }),
    firstYear: by(function (r) {
      return yearKey_(r['Academic year']) === 'first';
    }),
    secondYear: by(function (r) {
      return yearKey_(r['Academic year']) === 'second';
    }),
    eligibilityPending: by(function (r) {
      return r.Status === STATUS.ELIGIBILITY_PENDING || r.Status === STATUS.SUBMITTED;
    }),
    awaitingPayment: by(function (r) {
      return r.Status === STATUS.AWAITING_OFFLINE_PAYMENT;
    }),
    rejected: by(function (r) {
      return r.Status === STATUS.REJECTED;
    }),
    waitlisted: by(function (r) {
      return r.Status === STATUS.WAITLISTED;
    }),
    cancelled: by(function (r) {
      return r.Status === STATUS.CANCELLED;
    }),
    whatsappOptIn: by(function (r) {
      return r['WhatsApp group consent'] === 'Yes' && active_(r);
    }),
  };
}

/** Dashboard snapshot. Returned as a JSON string because google.script.run drops Date values. */
function adminData() {
  var me = requireAdmin_();
  var book = book_();
  var rows = readTab_(tab_(book, TABS.registrations, REG_COLUMNS));
  var allocations = readTab_(tab_(book, TABS.allocations, ALLOCATION_COLUMNS));
  var audit = readTab_(tab_(book, TABS.audit, AUDIT_COLUMNS));
  return JSON.stringify({
    me: me,
    paused: PropertiesService.getScriptProperties().getProperty('REGISTRATION_PAUSED') === 'true',
    inventory: publicCounts_(allocations, new Date()),
    stats: stats_(rows),
    registrations: rows.map(toClient_),
    audit: audit.slice(-500).map(function (a) {
      return { at: iso_(a.At), actor: a.Actor, action: a.Action, id: a['Registration ID'], details: a.Details };
    }),
  });
}

/**
 * One organiser action. Idempotent twice over: a repeated operation ID returns the first result,
 * and every action checks the current state (a second "confirm" never allocates a second pass).
 */
function adminAction(request) {
  var actor = requireAdmin_();
  if (!request || typeof request.opId !== 'string' || !/^[A-Za-z0-9-]{8,64}$/.test(request.opId)) throw new Error('Invalid request.');
  var cache = CacheService.getScriptCache();
  var key = 'op:' + request.opId;
  return withLock_(function () {
    var seen = cache.get(key);
    if (seen) return seen;
    var result = JSON.stringify(applyAction_(book_(), actor, request));
    cache.put(key, result, 21600);
    return result;
  });
}

function applyAction_(book, actor, req) {
  var regSheet = tab_(book, TABS.registrations, REG_COLUMNS);
  var rows = readTab_(regSheet);
  var rec = rows.filter(function (r) {
    return r['Registration ID'] === req.id;
  })[0];
  if (!rec) throw new Error('Unknown registration ' + req.id + '.');
  var allocSheet = tab_(book, TABS.allocations, ALLOCATION_COLUMNS);
  var allocations = readTab_(allocSheet);
  var live = allocations.filter(function (a) {
    return a['Registration ID'] === rec['Registration ID'] && !a['Cancelled at'];
  })[0];
  var note = text_(req.note, 500);
  var now = new Date();
  var patch = {};
  var inventoryChanged = false;
  var unchanged = function () {
    return { ok: true, unchanged: true, registration: toClient_(rec) };
  };
  var need = function (ok, message) {
    if (!ok) throw new Error(message);
  };
  switch (req.action) {
    case 'approve':
      need(rec.Status !== STATUS.CANCELLED && rec.Status !== STATUS.PAID_CONFIRMED, 'This registration is ' + rec.Status + '.');
      if (rec.Eligibility === 'APPROVED' && rec.Status === STATUS.AWAITING_OFFLINE_PAYMENT) return unchanged();
      patch = { Eligibility: 'APPROVED', Status: STATUS.AWAITING_OFFLINE_PAYMENT, 'Offline payment': rec['Offline payment'] || 'AWAITING' };
      break;
    case 'reject':
      need(note, 'Give a reason for rejecting.');
      need(!live, 'Cancel the confirmed pass before rejecting.');
      if (rec.Status === STATUS.REJECTED) return unchanged();
      patch = { Status: STATUS.REJECTED, Eligibility: 'REJECTED' };
      break;
    case 'verifyPayment':
      need(rec.Eligibility === 'APPROVED', 'Approve eligibility first.');
      need(rec.Status !== STATUS.CANCELLED, 'This registration is cancelled.');
      if (rec['Offline payment'] === 'VERIFIED') return unchanged();
      patch = { 'Offline payment': 'VERIFIED' };
      break;
    case 'confirm':
      if (live) return { ok: true, unchanged: true, registration: toClient_(rec) };
      patch = confirm_(book, actor, req, rec, rows, allocations, allocSheet, now);
      inventoryChanged = true;
      break;
    case 'waitlist':
      need(!live, 'Cancel the confirmed pass before waitlisting.');
      need(rec.Status !== STATUS.CANCELLED && rec.Status !== STATUS.REJECTED, 'This registration is ' + rec.Status + '.');
      if (rec.Status === STATUS.WAITLISTED) return unchanged();
      patch = { Status: STATUS.WAITLISTED };
      break;
    case 'cancel':
      need(note, 'Give a reason for cancelling.');
      if (rec.Status === STATUS.CANCELLED) return unchanged();
      if (live) {
        update_(allocSheet, live, { 'Cancelled at': now, 'Cancelled by': actor });
        inventoryChanged = true;
      }
      patch = { Status: STATUS.CANCELLED, Pass: live ? 'CANCELLED' : rec.Pass };
      break;
    case 'note':
      need(note, 'Write a note.');
      break;
    default:
      throw new Error('Unknown action.');
  }
  if (note) patch.Notes = [rec.Notes, '[' + Utilities.formatDate(now, 'Asia/Kolkata', 'yyyy-MM-dd HH:mm') + ' ' + actor + '] ' + note].filter(String).join('\n');
  patch['Updated at'] = now;
  update_(regSheet, rec, patch);
  audit_(book, actor, req.action.toUpperCase(), rec['Registration ID'], note || describe_(patch), req.opId);
  if (inventoryChanged) clearCounts_();
  return { ok: true, registration: toClient_(rec) };
}
function describe_(patch) {
  return Object.keys(patch)
    .filter(function (k) {
      return k !== 'Updated at';
    })
    .map(function (k) {
      return k + ': ' + iso_(patch[k]);
    })
    .join(', ');
}

/** Offline payment confirmation: eligibility, agreed tier, duplicate pass and capacity checks, then allocate. */
function confirm_(book, actor, req, rec, rows, allocations, allocSheet, now) {
  var year = yearKey_(rec['Academic year']);
  var y = MAITRI.years[year];
  if (rec.Status === STATUS.CANCELLED) throw new Error('This registration is cancelled.');
  if (rec.Eligibility !== 'APPROVED') throw new Error('Approve eligibility first.');
  if (rec['Offline payment'] !== 'VERIFIED' && req.paymentVerified !== true)
    throw new Error('Confirm that you verified the offline payment through the authorised collection process.');
  var requested = tierKey_(rec['Ticket requested']) || 'regular';
  var tier = req.tier || requested;
  if (!y.tiers[tier]) throw new Error('Unknown ticket tier.');
  if (tier !== requested && req.studentAgreed !== true)
    throw new Error('The student asked for ' + y.tiers[requested].label + '. Record their agreement to ' + y.tiers[tier].label + ' (₹' + y.tiers[tier].price + ') before confirming.');
  var sameStudent = rows
    .filter(function (r) {
      return r['Registration ID'] !== rec['Registration ID'] && (r['Verified email'] === rec['Verified email'] || String(r['Registration number']) === String(rec['Registration number']));
    })
    .map(function (r) {
      return r['Registration ID'];
    });
  var duplicate = allocations.filter(function (a) {
    return !a['Cancelled at'] && sameStudent.indexOf(a['Registration ID']) >= 0;
  })[0];
  if (duplicate) throw new Error('This student already has a confirmed pass: ' + duplicate['Registration ID'] + '.');
  var counts = counts_(allocations);
  var cap = y.tiers[tier].capacity;
  if (counts[year][tier] >= cap)
    throw new Error(
      y.label + ' ' + y.tiers[tier].label + ' is sold out (' + cap + '/' + cap + ').' + (tier === 'early' ? ' Ask the student to agree to Regular (₹' + y.tiers.regular.price + '), then confirm as Regular.' : ' Waitlist the student.'),
    );
  append_(allocSheet, {
    'Allocation ID': 'ALC-' + Utilities.getUuid(),
    'Registration ID': rec['Registration ID'],
    Year: y.label,
    Tier: y.tiers[tier].label,
    'Amount (₹)': y.tiers[tier].price,
    'Confirmed at': now,
    'Confirmed by': actor,
    'Operation ID': req.opId,
  });
  return {
    Status: STATUS.PAID_CONFIRMED,
    Pass: 'CONFIRMED',
    'Offline payment': 'VERIFIED',
    'Ticket assigned': y.tiers[tier].label,
    'Amount (₹)': y.tiers[tier].price,
    'Confirmed at': now,
    'Confirmed by': actor,
  };
}
