/**
 * MAITRI Native Website Intake — TEST (Script C)
 *
 * A standalone, intake-only Apps Script web app. It accepts registration requests ONLY from the
 * RUBARU website's Cloudflare Worker, which has already verified the student's Google sign-in.
 * Each request is an HMAC-signed JSON envelope (doPost cannot read custom headers):
 *
 *   { "v": 1, "ts": <ms>, "nonce": "<uuid>", "payload": "<json string>", "sig": "<hex>" }
 *   sig = hex(HMAC-SHA256(SIGNING_SECRET, "v1." + ts + "." + nonce + "." + payload))
 *
 * It appends one row to "WebsiteIntake" (the exact 22-column schema below) and one
 * row to "WebsiteAudit". Script A alone imports into Registrations under its own lock.
 * It never approves eligibility, verifies payment or allocates a ticket: those stay
 * in Script A. Column B ("Form Response ID") holds "WEB-<request id>" for website registrations.
 *
 * Script properties (Project Settings → Script properties):
 *   SHEET_ID          ID of the "MAITRI REGISTRATION TEST" spreadsheet (from its URL).
 *   SIGNING_SECRET    Same value as the Worker secret SCRIPT_C_SIGNING_SECRET (64+ random characters).
 *   REGISTRATION_MODE "staging" or "open"; default closed. Public mode needs confirmed ranges.
 *   STAGING_TEST_EMAILS Comma-separated exact college emails; empty means nobody.
 *   PRIVATE_IMPORT_READY "true" only after Script A's private importer is installed.
 *
 * Deploy: Deploy → New deployment → Web app → Execute as: Me → Who has access: Anyone.
 * "Anyone" is required for the Worker to reach it; unsigned or stale requests are refused.
 */

/* ── Rules: a copy of config/maitri.json in the website repository (a unit test keeps them equal) ── */
var INTAKE = {
  event: 'RUBARU: MAITRI',
  deadline: '2026-10-21T23:59:00+05:30',
  termsVersion: 'maitri-2026-v3',
  whatsappConsentVersion: 'maitri-whatsapp-v1',
  earlyBirdSalesClosed: true,
  eligibility: {
    domain: 'iiitkalyani.ac.in',
    confirmed: true,
    localPart: '^(?:ece|cse|cscy|csai)(\\d{2})(\\d{3})$',
  },
  years: {
    FIRST: {
      label: 'First Year',
      registrationNumbers: [1613, 1852],
      emailBatch: '26',
      emailSerials: [1, 202],
      tiers: {
        EARLY: { label: 'Early Bird', price: 489, capacity: 25 },
        REGULAR: { label: 'Regular', price: 639, capacity: 75 },
      },
    },
    SECOND: {
      label: 'Second Year',
      registrationNumbers: [1401, 1612],
      emailBatch: '25',
      emailSerials: [1, 212],
      tiers: {
        EARLY: { label: 'Early Bird', price: 689, capacity: 10 },
        REGULAR: { label: 'Regular', price: 839, capacity: 65 },
      },
    },
  },
};

/** Script A's sheets. Script C refuses to write if the live headers differ in any way. */
var REGISTRATION_HEADERS = [
  'Registration ID',
  'Form Response ID',
  'Academic Year',
  'Full Name',
  'College Email',
  'Registration Number',
  'Branch',
  'Food Preference',
  'Residency',
  'WhatsApp Number',
  'WhatsApp Consent',
  'Requested Tier',
  'Assigned Tier',
  'Ticket Amount INR',
  'Eligibility Status',
  'Payment Status',
  'Registration Status',
  'Submitted At',
  'Confirmed At',
  'Confirmed By',
  'Consent Version',
  'Consent At',
];
var AUDIT_HEADERS = ['Timestamp', 'Action', 'Registration ID', 'Actor', 'Details'];
var CONTROL_HEADERS = ['Timestamp', 'Action', 'Actor', 'Status', 'Deadline', 'Audience', 'Revision'];
var COL = {};
REGISTRATION_HEADERS.forEach(function (h, i) {
  COL[h] = i;
});

var MAX_SKEW_MS = 5 * 60 * 1000;
var NONCE_TTL_S = 15 * 60;
var ATTEMPTS_PER_EMAIL = 10; // per 10 minutes

/* ── Web app entry points ──────────────────────────────────────────────────────────────────── */

function doPost(e) {
  var out;
  try {
    out = intake_(e && e.postData ? e.postData.contents : '', Date.now());
  } catch (err) {
    console.error('intake_failed ' + (err && err.name ? err.name : 'Error'));
    out = { ok: false, code: 'UNAVAILABLE' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/** Health check only: no data. */
function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, service: 'maitri-intake', version: 1 })).setMimeType(ContentService.MimeType.JSON);
}

/* ── Envelope authentication ───────────────────────────────────────────────────────────────── */

function hex_(bytes) {
  return bytes
    .map(function (b) {
      return ((b + 256) % 256).toString(16);
    })
    .map(function (h) {
      return h.length === 1 ? '0' + h : h;
    })
    .join('');
}
function sameText_(a, b) {
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
/** Returns the verified payload object, or a refusal. */
function authenticate_(raw, now) {
  if (typeof raw !== 'string' || raw.length > 12000) return { refusal: { ok: false, code: 'UNAUTHORIZED' } };
  var secret = PropertiesService.getScriptProperties().getProperty('SIGNING_SECRET');
  if (!secret || secret.length < 32) {
    console.error('not_configured SIGNING_SECRET');
    return { refusal: { ok: false, code: 'UNAVAILABLE' } };
  }
  var env;
  try {
    env = JSON.parse(raw || '');
  } catch (err) {
    return { refusal: { ok: false, code: 'UNAUTHORIZED' } };
  }
  if (
    !env ||
    env.v !== 1 ||
    typeof env.ts !== 'number' ||
    typeof env.nonce !== 'string' ||
    !/^[A-Za-z0-9-]{16,64}$/.test(env.nonce) ||
    typeof env.payload !== 'string' ||
    env.payload.length > 8192 ||
    typeof env.sig !== 'string' ||
    !/^[a-f0-9]{64}$/.test(env.sig)
  )
    return { refusal: { ok: false, code: 'UNAUTHORIZED' } };
  var expected = hex_(Utilities.computeHmacSha256Signature('v1.' + env.ts + '.' + env.nonce + '.' + env.payload, secret));
  if (!sameText_(expected, env.sig)) return { refusal: { ok: false, code: 'UNAUTHORIZED' } };
  if (Math.abs(now - env.ts) > MAX_SKEW_MS) return { refusal: { ok: false, code: 'EXPIRED' } };
  try {
    return { payload: JSON.parse(env.payload), nonce: env.nonce };
  } catch (err) {
    return { refusal: { ok: false, code: 'INVALID', message: 'Invalid request.' } };
  }
}
/**
 * Single use of a signed envelope. CacheService has no atomic check-and-set, so for writes this is
 * called while holding the script lock (no two writers can both see the nonce as unused). Signed
 * count reads consume it outside the lock: a race there only repeats a read-only answer.
 */
function consumeNonce_(nonce) {
  var cache = CacheService.getScriptCache();
  var key = 'nonce:' + nonce;
  if (cache.get(key)) return false;
  cache.put(key, '1', NONCE_TTL_S);
  return true;
}

/* ── Validation (repeats the Worker's checks: the sheet must never trust the network) ───────── */

function clean_(value, max) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}
function invalid_(message) {
  return { ok: false, code: 'INVALID', message: message };
}
/** One-time setup after the owner confirms public launch rules and Script A configures PUBLIC state. */
function configureProductionIntake() {
  if (Session.getActiveUser().getEmail().toLowerCase() !== 'iiitkalyanifreshers@gmail.com') throw new Error('Unauthorized');
  var properties = PropertiesService.getScriptProperties();
  if (!INTAKE.eligibility.confirmed || registrationControl_(properties, Date.now()).audience !== 'PUBLIC') throw new Error('Public launch is not configured');
  properties.setProperty('REGISTRATION_MODE', 'open');
  properties.setProperty('STAGING_TEST_EMAILS', '');
}

/** Organizer-confirmed prefix, batch and serial eligibility from the verified college email. */
function checkEmail_(email, year) {
  var domain = INTAKE.eligibility.domain;
  var at = email.lastIndexOf('@');
  if (at < 1 || email.slice(at + 1) !== domain) return { ok: false, code: 'NOT_ELIGIBLE', message: 'Sign in with your @' + domain + ' Google account.' };
  var match = new RegExp(INTAKE.eligibility.localPart).exec(email.slice(0, at));
  if (!match) return { ok: false, code: 'NOT_ELIGIBLE', message: 'This college account is not eligible for MAITRI registration.' };
  var batch = match[1];
  var serial = Number(match[2]);
  var rule = INTAKE.years[year];
  var other = Object.keys(INTAKE.years).filter(function (y) {
    return y !== year && INTAKE.years[y].emailBatch === batch;
  })[0];
  if (other) return { ok: false, code: 'NOT_ELIGIBLE', message: 'Your college account belongs to ' + INTAKE.years[other].label + '. Use the ' + INTAKE.years[other].label + ' form.' };
  var serials = rule.emailSerials;
  if (batch !== rule.emailBatch || (serials && (serial < serials[0] || serial > serials[1])))
    return { ok: false, code: 'NOT_ELIGIBLE', message: 'Only ' + rule.label + ' students can use this form.' };
  return { ok: true };
}
/** Returns a clean registration object, or a refusal. */
function validate_(p) {
  if (!p || typeof p !== 'object') return invalid_('Invalid request.');
  if (typeof p.requestId !== 'string' || !/^[A-Za-z0-9-]{16,64}$/.test(p.requestId)) return invalid_('Invalid request.');
  var year = p.year;
  if (!Object.prototype.hasOwnProperty.call(INTAKE.years, year)) return invalid_('Choose First Year or Second Year.');
  var rule = INTAKE.years[year];
  var email = clean_(p.email, 254).toLowerCase();
  var props = PropertiesService.getScriptProperties();
  var mode = props.getProperty('REGISTRATION_MODE');
  if (p.policy === 'batch' && mode === 'open' && INTAKE.eligibility.confirmed && Object.keys(INTAKE.years).every(function (y) {
    var range = INTAKE.years[y].emailSerials;
    return range && range.length === 2 && range.every(Number.isInteger) && range[0] >= 0 && range[1] <= 999 && range[0] <= range[1];
  })) {
    var eligible = checkEmail_(email, year);
    if (!eligible.ok) return eligible;
  } else if (mode !== 'staging' || p.policy !== 'staging-allowlist' || (props.getProperty('STAGING_TEST_EMAILS') || '').split(',').map(function (e) { return e.trim().toLowerCase(); }).indexOf(email) < 0 || !/^[^\s@]+@iiitkalyani\.ac\.in$/.test(email)) {
    return { ok: false, code: 'NOT_ELIGIBLE', message: 'Sign in with your @' + INTAKE.eligibility.domain + ' Google account.' };
  }
  var eligible = checkEmail_(email, year);
  if (!eligible.ok) return eligible;
  var number = clean_(p.registrationNumber, 8);
  var range = rule.registrationNumbers;
  if (!/^\d{4}$/.test(number) || Number(number) < range[0] || Number(number) > range[1])
    return invalid_('Enter your ' + rule.label + ' registration number (' + range[0] + '–' + range[1] + ').');
  var name = clean_(p.name, 120);
  var branch = clean_(p.branch, 80);
  if (!name || !branch) return invalid_('Complete every required field.');
  if (['Vegetarian', 'Non-Vegetarian'].indexOf(p.food) < 0) return invalid_('Choose a food preference.');
  if (['Hosteller', 'Day Scholar'].indexOf(p.residency) < 0) return invalid_('Choose hostel or day scholar.');
  if (!Object.prototype.hasOwnProperty.call(rule.tiers, p.tier)) return invalid_('Choose a pass.');
  if (p.termsVersion !== INTAKE.termsVersion || p.privacyAccepted !== true) return invalid_('Accept the current Terms & Conditions and privacy notice.');
  // The WhatsApp number is required for every registration; group consent is separate and optional.
  var consent = p.whatsappConsent === true;
  var phone = clean_(p.whatsappNumber, 16);
  if (!/^\+91[6-9]\d{9}$/.test(phone)) return invalid_('Please enter a valid 10-digit WhatsApp number.');
  return {
    ok: true,
    value: {
      requestKey: 'WEB-' + p.requestId,
      email: email,
      year: year,
      name: name,
      number: number,
      branch: branch,
      food: p.food,
      residency: p.residency,
      tier: p.tier,
      consent: consent,
      phone: phone,
    },
  };
}

/* ── Sheet access ──────────────────────────────────────────────────────────────────────────── */

/** Student-entered text must never become a formula; "+91…" must stay text. */
function cell_(value) {
  return typeof value === 'string' && /^[=+\-@]/.test(value) ? "'" + value : value;
}
function headersMatch_(sheet, expected) {
  if (!sheet || sheet.getLastColumn() !== expected.length) return false;
  var head = sheet.getRange(1, 1, 1, expected.length).getValues()[0];
  for (var i = 0; i < expected.length; i++) if (String(head[i]).trim() !== expected[i]) return false;
  return true;
}
function newId_(taken) {
  for (;;) {
    var id = 'MAI-' + Utilities.getUuid().replace(/-/g, '').slice(0, 12).toUpperCase();
    if (!taken[id]) return id;
  }
}

/* ── Intake ───────────────────────────────────────────────────────────────────────────────── */

/**
 * Authenticate first, outside the lock, so unsigned or replayed requests can never queue ahead of
 * real registrations. Count reads are read-only and cached for 15 seconds; only registration
 * writes take the script lock.
 */
function intake_(raw, now) {
  var auth = authenticate_(raw, now);
  if (auth.refusal) return auth.refusal;
  var props = PropertiesService.getScriptProperties();
  if (auth.payload && auth.payload.action === 'control') {
    if (!consumeNonce_(auth.nonce)) return { ok: false, code: 'REPLAYED' };
    return registrationControl_(props, now);
  }
  if (auth.payload && auth.payload.action === 'counts') {
    if (!consumeNonce_(auth.nonce)) return { ok: false, code: 'REPLAYED' };
    var cache = CacheService.getScriptCache();
    var hit = cache.get('counts');
    if (hit) return Object.assign(JSON.parse(hit), { control: registrationControl_(props, now) });
    var counts = publicCounts_(props, now);
    if (counts.ok) cache.put('counts', JSON.stringify(counts), 15);
    return Object.assign(counts, { control: registrationControl_(props, now) });
  }
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return { ok: false, code: 'UNAVAILABLE' };
  try {
    if (!consumeNonce_(auth.nonce)) return { ok: false, code: 'REPLAYED' };
    return lockedIntake_(auth.payload, props, now);
  } finally {
    SpreadsheetApp.flush();
    lock.releaseLock();
  }
}

function lockedIntake_(payload, props, now) {
  now = Math.max(now, Date.now()); // Lock contention must not extend the official deadline.
  if (['staging', 'open'].indexOf(props.getProperty('REGISTRATION_MODE')) < 0 || props.getProperty('PRIVATE_IMPORT_READY') !== 'true' || now >= Date.parse(INTAKE.deadline)) return { ok: false, code: 'CLOSED' };
  // Fresh shared state on every write; never authorize from the cached aggregate counts.
  var control = registrationControl_(props, now);
  if (!control.ok || control.status !== 'OPEN' || !payload || (control.audience === 'STAGING' ? payload.policy !== 'staging-allowlist' : payload.policy !== 'batch')) return { ok: false, code: 'CLOSED' };
  var checked = validate_(payload);
  if (!checked.ok) return checked;
  var r = checked.value;
  var cache = CacheService.getScriptCache();
  var attemptsKey = 'attempts:' + r.email;
  var attempts = Number(cache.get(attemptsKey) || 0);
  if (attempts >= ATTEMPTS_PER_EMAIL) return { ok: false, code: 'RATE_LIMITED' };
  cache.put(attemptsKey, String(attempts + 1), 600);

    var book = SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
    var sheet = book.getSheetByName('WebsiteIntake');
    var audit = book.getSheetByName('WebsiteAudit');
    var canonical = book.getSheetByName('Registrations');
    if (!headersMatch_(sheet, REGISTRATION_HEADERS) || !headersMatch_(canonical, REGISTRATION_HEADERS) || !headersMatch_(audit, AUDIT_HEADERS)) {
      console.error('schema_mismatch');
      return { ok: false, code: 'UNAVAILABLE' };
    }
    var last = sheet.getLastRow();
    var rows = last > 1 ? sheet.getRange(2, 1, last - 1, REGISTRATION_HEADERS.length).getValues() : [];
    var ledger = canonical.getLastRow() > 1 ? canonical.getRange(2, 1, canonical.getLastRow() - 1, REGISTRATION_HEADERS.length).getValues() : [];
    rows = rows.concat(ledger);
    var taken = {};
    var sold = {};
    var conflict = '';
    Object.keys(INTAKE.years).forEach(function (y) {
      sold[y] = { EARLY: 0, REGULAR: 0 };
    });
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      var id = String(row[COL['Registration ID']]);
      var rowEmail = String(row[COL['College Email']]).trim().toLowerCase();
      taken[id] = true;
      // The same request retried (timeout, double click): return the first result.
      if (String(row[COL['Form Response ID']]) === r.requestKey) {
        if (rowEmail !== r.email || String(row[2]) !== r.year || String(row[5]) !== r.number || String(row[11]) !== r.tier || (String(row[3]) !== r.name && String(row[3]) !== cell_(r.name)) || (String(row[6]) !== r.branch && String(row[6]) !== cell_(r.branch)) || String(row[7]) !== r.food || String(row[8]) !== r.residency || (String(row[9]) !== r.phone && String(row[9]) !== cell_(r.phone)) || String(row[10]) !== (r.consent ? 'YES' : 'NO')) return { ok: false, code: 'IDEMPOTENCY_CONFLICT' };
        return { ok: true, registrationId: id, status: String(row[COL['Registration Status']]), replay: true };
      }
      // One verified email = one MAITRI registration, whatever its status or year.
      if (rowEmail === r.email) {
        audit.appendRow([new Date(now), 'WEBSITE_DUPLICATE_REFUSED', id, 'website-intake', 'A new website request used an email that is already registered.']);
        return { ok: false, code: 'ALREADY_REGISTERED' };
      }
      if (String(row[COL['Registration Number']]).trim() === r.number) conflict = conflict || id;
      var y = String(row[COL['Academic Year']]).trim().toUpperCase();
      var t = String(row[COL['Assigned Tier']]).trim().toUpperCase();
      if (String(row[COL['Registration Status']]).trim() === 'PAID_CONFIRMED' && sold[y] && sold[y][t] !== undefined) sold[y][t]++;
    }
    if (conflict) return { ok: false, code: 'NUMBER_REGISTERED' };
    var tiers = INTAKE.years[r.year].tiers;
    // Read tier policy again immediately before acceptance, independently of cached counts.
    var sales = ticketSales_(book);
    if (!sales) return { ok: false, code: 'UNAVAILABLE' };
    if (!sales[r.year][r.tier]) return { ok: false, code: r.tier === 'EARLY' ? 'EARLY_SOLD_OUT' : 'SOLD_OUT' };
    if (sold[r.year].EARLY >= tiers.EARLY.capacity && sold[r.year].REGULAR >= tiers.REGULAR.capacity) return { ok: false, code: 'SOLD_OUT' };
    if (r.tier === 'EARLY' && sold[r.year].EARLY >= tiers.EARLY.capacity) return { ok: false, code: 'EARLY_SOLD_OUT' };
    if (r.tier === 'REGULAR' && sold[r.year].REGULAR >= tiers.REGULAR.capacity) return { ok: false, code: 'SOLD_OUT' };

    var review = !!conflict;
    var registrationId = newId_(taken);
    var at = new Date(now);
    var record = [];
    record[COL['Registration ID']] = registrationId;
    record[COL['Form Response ID']] = r.requestKey;
    record[COL['Academic Year']] = r.year;
    record[COL['Full Name']] = r.name;
    record[COL['College Email']] = r.email;
    record[COL['Registration Number']] = r.number;
    record[COL['Branch']] = r.branch;
    record[COL['Food Preference']] = r.food;
    record[COL['Residency']] = r.residency;
    record[COL['WhatsApp Number']] = r.phone;
    record[COL['WhatsApp Consent']] = r.consent ? 'YES' : 'NO';
    record[COL['Requested Tier']] = r.tier;
    record[COL['Assigned Tier']] = '';
    record[COL['Ticket Amount INR']] = '';
    record[COL['Eligibility Status']] = review ? 'NEEDS_REVIEW' : 'PENDING_REVIEW';
    record[COL['Payment Status']] = 'NOT_VERIFIED';
    record[COL['Registration Status']] = review ? 'NEEDS_REVIEW' : 'SUBMITTED';
    record[COL['Submitted At']] = at;
    record[COL['Confirmed At']] = '';
    record[COL['Confirmed By']] = '';
    record[COL['Consent Version']] = r.consent ? INTAKE.whatsappConsentVersion : '';
    record[COL['Consent At']] = r.consent ? at : '';
    sheet.appendRow(record.map(cell_));
    SpreadsheetApp.flush();
    audit.appendRow([
      at,
      'WEBSITE_SUBMISSION',
      registrationId,
      'website-intake',
      'year=' + r.year + '; tier=' + r.tier + '; terms=' + INTAKE.termsVersion + '; privacy=accepted; whatsapp=' + (r.consent ? 'YES' : 'NO') + (review ? '; NEEDS_REVIEW: registration number already used by ' + conflict : ''),
    ]);
    return { ok: true, registrationId: registrationId, status: review ? 'NEEDS_REVIEW' : 'SUBMITTED' };
}

/** Script A alone appends this protected audit/state sheet. Public reads expose no administrator data. */
function registrationControl_(props, now) {
  var book = SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
  var sheet = book.getSheetByName('RegistrationControl');
  if (!headersMatch_(sheet, CONTROL_HEADERS) || sheet.getLastRow() < 2) return { ok: false, status: 'CLOSED' };
  var row = sheet.getRange(sheet.getLastRow(), 1, 1, CONTROL_HEADERS.length).getValues()[0];
  if (['OPEN', 'CLOSED'].indexOf(row[3]) < 0 || row[4] !== INTAKE.deadline || ['STAGING', 'PUBLIC'].indexOf(row[5]) < 0 || String(row[2]).toLowerCase() !== 'iiitkalyanifreshers@gmail.com' || !row[6] || !Number.isFinite(new Date(row[0]).getTime())) return { ok: false, status: 'CLOSED' };
  return { ok: true, status: now >= Date.parse(INTAKE.deadline) ? 'CLOSED' : row[3], audience: row[5], deadline: INTAKE.deadline, sales: ticketSales_(book) };
}

var TICKET_SALES_HEADERS = ['Timestamp', 'Action', 'Actor', 'Year', 'Early Bird Sales', 'Regular Sales', 'Revision'];
function ticketSales_(book) {
  var sheet = book.getSheetByName('TicketAvailability');
  if (!headersMatch_(sheet, TICKET_SALES_HEADERS) || sheet.getLastRow() < 3) return null;
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 7).getValues();
  var sales = {};
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (!['FIRST', 'SECOND'].includes(r[3]) || !['OPEN', 'CLOSED'].includes(r[4]) || !['OPEN', 'CLOSED'].includes(r[5]) || String(r[2]).toLowerCase() !== 'iiitkalyanifreshers@gmail.com' || !r[6] || !Number.isFinite(new Date(r[0]).getTime())) return null;
    sales[r[3]] = { EARLY: r[4] === 'OPEN', REGULAR: r[5] === 'OPEN' };
  }
  return sales.FIRST && sales.SECOND ? sales : null;
}

/** Editor-only acceptance check. No identity, registration row or payment is fabricated. */
function verifyClosedRegistrationControl() {
  if (Session.getActiveUser().getEmail().toLowerCase() !== 'iiitkalyanifreshers@gmail.com') throw new Error('Unauthorized');
  var props = PropertiesService.getScriptProperties();
  var control = registrationControl_(props, Date.now());
  if (!control.ok || control.status !== 'CLOSED') throw new Error('Close registrations in the private dashboard first.');
  var result = lockedIntake_({ policy: 'staging-allowlist' }, props, Date.now());
  if (result.code !== 'CLOSED') throw new Error('Closed-state enforcement failed.');
  console.log(JSON.stringify({ sharedState: control.status, submissionResult: result.code, rowsWritten: 0 }));
}

/** Same canonical confirmed ledger as Script B; callable only through an authenticated envelope. */
function publicCounts_(props, now) {
  var sheet = SpreadsheetApp.openById(props.getProperty('SHEET_ID')).getSheetByName('Registrations');
  if (!headersMatch_(sheet, REGISTRATION_HEADERS)) return { ok: false, code: 'UNAVAILABLE' };
  var result = { ok: true, updatedAt: new Date(now).toISOString(), totalSold: 0, totalCapacity: 175 };
  Object.keys(INTAKE.years).forEach(function (y) {
    result[y] = {};
    ['EARLY', 'REGULAR'].forEach(function (t) { result[y][t] = { sold: 0, capacity: INTAKE.years[y].tiers[t].capacity }; });
  });
  var rows = sheet.getLastRow() > 1 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, REGISTRATION_HEADERS.length).getValues() : [];
  rows.forEach(function (r) {
    var state = String(r[16]).trim().toUpperCase();
    if (state !== 'PAID_CONFIRMED') return;
    var year = String(r[2]).trim().toUpperCase();
    var tier = String(r[12]).trim().toUpperCase();
    // A confirmed payment reserves capacity even while eligibility is being reviewed; counting never approves eligibility.
    if (!Object.prototype.hasOwnProperty.call(INTAKE.years, year) || ['EARLY', 'REGULAR'].indexOf(tier) < 0 || String(r[15]).trim().toUpperCase() !== 'VERIFIED_OFFLINE') throw new Error('Inconsistent confirmed ledger');
    result[year][tier].sold++;
    result.totalSold++;
  });
  return result;
}

/** Run once from the editor (Run → setupWebsiteIntake) as the admin. Never creates or replaces Script A's ledger. */
function setupWebsiteIntake() {
  if (Session.getActiveUser().getEmail().toLowerCase() !== 'iiitkalyanifreshers@gmail.com') throw new Error('Unauthorized');
  var book = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
  if (!headersMatch_(book.getSheetByName('Registrations'), REGISTRATION_HEADERS)) throw new Error('Canonical schema mismatch');
  [['WebsiteIntake', REGISTRATION_HEADERS], ['WebsiteAudit', AUDIT_HEADERS]].forEach(function (pair) {
    var sheet = book.getSheetByName(pair[0]);
    if (sheet) { if (!headersMatch_(sheet, pair[1])) throw new Error('Schema mismatch'); return; }
    sheet = book.insertSheet(pair[0]);
    sheet.appendRow(pair[1]);
    sheet.setFrozenRows(1);
  });
}
