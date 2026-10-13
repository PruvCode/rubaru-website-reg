/**
 * Ledger: website registration requests → normalised Registrations rows; organiser confirmations → Allocations.
 * Allocations is the source of truth for SOLD counts. Every write that touches inventory runs under
 * the script lock, and reconcile_() repairs a Registrations row whose multi-sheet update was cut off.
 */

/* ── Pure helpers (unit-tested in Node) ─────────────────────────────────────────────────────── */

function tierKey_(text) {
  var s = String(text || '')
    .trim()
    .toLowerCase();
  return s.indexOf('early') === 0 ? 'early' : s.indexOf('regular') === 0 ? 'regular' : '';
}
function ticketChoice_(year, tier) {
  var t = MAITRI.years[year].tiers[tier];
  return t.label + ' — ₹' + t.price;
}
function yearKey_(label) {
  var s = String(label || '')
    .trim()
    .toLowerCase();
  return s.indexOf('first') === 0 || s === '1' ? 'first' : s.indexOf('second') === 0 || s === '2' ? 'second' : '';
}
/** Indian mobile number → +91XXXXXXXXXX, or '' when it is not one. */
function normalizePhone_(raw) {
  var digits = String(raw || '').replace(/[\s()-]/g, '');
  var match = /^(?:\+?91|0)?([6-9]\d{9})$/.exec(digits);
  return match ? '+91' + match[1] : '';
}
function checked_(answer, choice) {
  return [].concat(answer || []).indexOf(choice) >= 0;
}
function text_(value, max) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}
function active_(row) {
  return row.Status !== STATUS.REJECTED && row.Status !== STATUS.CANCELLED;
}

/** One form response → a Registrations record. Validation here never trusts the Form's own checks. */
function normalize_(year, raw) {
  var y = MAITRI.years[year];
  var a = raw.answers || {};
  var issues = [];
  var rejected = false;
  var email = String(raw.email || '')
    .trim()
    .toLowerCase();
  var number = String(a[Q.number] || '').trim();
  var tier = tierKey_(a[Q.ticket]);
  // The number is required (organisers coordinate the offline payment on it); the group is optional.
  var consent = checked_(a[Q.whatsapp], CHOICES.whatsapp);
  var phone = normalizePhone_(a[Q.phone]);
  var terms = checked_(a[Q.terms], CHOICES.terms);
  var privacy = checked_(a[Q.privacy], CHOICES.privacy);
  if (!email) issues.push('No verified Google email was collected');
  else if (email.slice(-(MAITRI.domain.length + 1)) !== '@' + MAITRI.domain) {
    rejected = true;
    issues.push('Not an @' + MAITRI.domain + ' Google account');
  }
  if (!/^\d{4}$/.test(number) || Number(number) < y.min || Number(number) > y.max) {
    rejected = true;
    issues.push('Registration number "' + text_(number, 20) + '" is outside ' + y.min + '–' + y.max + ' (' + y.label + ')');
  }
  if (!terms || !privacy) {
    rejected = true;
    issues.push('Terms or privacy notice not accepted');
  }
  if (!tier) issues.push('No ticket preference');
  if (CHOICES.food.indexOf(a[Q.food]) < 0) issues.push('No food preference');
  if (CHOICES.residence.indexOf(a[Q.residence]) < 0) issues.push('No hostel/day scholar answer');
  if (!phone) issues.push('No valid WhatsApp number');
  return {
    Form: y.label,
    'Response ID': raw.responseId,
    'Submitted at': raw.submittedAt,
    'Full name': text_(a[Q.name], 120),
    'Verified email': email,
    'Registration number': number,
    'Academic year': y.label,
    Branch: text_(a[Q.branch], 80),
    'Food preference': CHOICES.food.indexOf(a[Q.food]) >= 0 ? a[Q.food] : '',
    Residence: CHOICES.residence.indexOf(a[Q.residence]) >= 0 ? a[Q.residence] : '',
    'Ticket requested': tier ? y.tiers[tier].label : '',
    'Ticket assigned': '',
    'Amount (₹)': tier ? y.tiers[tier].price : '',
    Status: rejected ? STATUS.REJECTED : STATUS.SUBMITTED,
    Eligibility: rejected ? 'REJECTED' : 'PENDING',
    'Offline payment': rejected ? '' : 'AWAITING',
    Pass: 'NONE',
    'WhatsApp group consent': consent ? 'Yes' : 'No',
    'WhatsApp number': phone,
    'Consent at': consent ? raw.submittedAt : '',
    'Consent version': consent ? MAITRI.consentVersion : '',
    'Terms accepted': terms ? MAITRI.termsVersion : 'No',
    'Privacy accepted': privacy ? 'Yes' : 'No',
    Notes: '',
    Issues: issues.join('; '),
    'Updated at': raw.submittedAt,
  };
}

/** Moves a SUBMITTED record to its first real state: duplicate, roster and capacity checks. */
function evaluate_(rec, rows, roster, counts) {
  if (rec.Status !== STATUS.SUBMITTED) return rec;
  var year = yearKey_(rec['Academic year']);
  var issues = rec.Issues ? [rec.Issues] : [];
  var dups = rows.filter(function (r) {
    return active_(r) && (r['Verified email'] === rec['Verified email'] || String(r['Registration number']) === rec['Registration number']);
  });
  rec.Status = STATUS.ELIGIBILITY_PENDING;
  if (dups.length)
    issues.push(
      'Possible duplicate of ' +
        dups
          .map(function (r) {
            return r['Registration ID'];
          })
          .join(', '),
    );
  if (yearFull_(counts, year)) {
    rec.Status = STATUS.WAITLISTED;
    issues.push(MAITRI.years[year].label + ' passes were fully allocated when this request arrived');
  } else if (!dups.length && roster.length) {
    var match = roster.filter(function (s) {
      return String(s['Registration number']).trim() === rec['Registration number'];
    })[0];
    var sameYear = match && (!match['Academic year'] || yearKey_(match['Academic year']) === year);
    if (match && sameYear && String(match['Institutional email']).trim().toLowerCase() === rec['Verified email']) {
      rec.Eligibility = 'APPROVED';
      rec.Status = STATUS.AWAITING_OFFLINE_PAYMENT;
      rec.Notes = 'Eligibility verified against the Students roster.';
    } else issues.push(match ? 'Students roster email or year does not match' : 'Not found in the Students roster');
  }
  rec.Issues = issues.join('; ');
  return rec;
}

/** Active (not cancelled) allocations per year and tier. */
function counts_(allocations) {
  var counts = {};
  Object.keys(MAITRI.years).forEach(function (year) {
    counts[year] = { early: 0, regular: 0 };
  });
  allocations.forEach(function (a) {
    var year = yearKey_(a.Year);
    var tier = tierKey_(a.Tier);
    if (!a['Cancelled at'] && counts[year] && tier) counts[year][tier]++;
  });
  return counts;
}
function yearFull_(counts, year) {
  var t = MAITRI.years[year].tiers;
  return counts[year].early >= t.early.capacity && counts[year].regular >= t.regular.capacity;
}
function registrationClosed_(now) {
  return now > new Date(MAITRI.deadline) || PropertiesService.getScriptProperties().getProperty('REGISTRATION_PAUSED') === 'true';
}
/** Public inventory: counts only, never student data. */
function publicCounts_(allocations, now) {
  var counts = counts_(allocations);
  var closed = registrationClosed_(now);
  var years = {};
  Object.keys(MAITRI.years).forEach(function (year) {
    var y = MAITRI.years[year];
    var out = { label: y.label };
    ['early', 'regular'].forEach(function (tier) {
      var cap = y.tiers[tier].capacity;
      out[tier] = { price: y.tiers[tier].price, capacity: cap, sold: Math.min(counts[year][tier], cap), remaining: Math.max(cap - counts[year][tier], 0) };
    });
    out.earlySoldOut = out.early.remaining === 0;
    out.soldOut = out.earlySoldOut && out.regular.remaining === 0;
    out.open = !closed && !out.soldOut;
    years[year] = out;
  });
  return { ok: true, event: MAITRI.event, updatedAt: now.toISOString(), deadline: MAITRI.deadline, years: years };
}

/* ── Sheet access ───────────────────────────────────────────────────────────────────────────── */

function book_() {
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}
function tab_(book, name, columns) {
  var sheet = book.getSheetByName(name);
  if (!sheet) {
    sheet = book.insertSheet(name);
    sheet.appendRow(columns);
    sheet.setFrozenRows(1);
  }
  return sheet;
}
/** Rows as objects keyed by the header row (organisers may reorder or add columns). */
function readTab_(sheet) {
  var last = sheet.getLastRow();
  if (last < 2) return [];
  var values = sheet.getRange(1, 1, last, sheet.getLastColumn()).getValues();
  var head = values[0];
  return values.slice(1).map(function (row, i) {
    var record = { _row: i + 2 };
    head.forEach(function (h, k) {
      record[h] = row[k];
    });
    return record;
  });
}
/** Student-entered text must never become a formula. */
function cell_(value) {
  if (value === undefined || value === null) return '';
  return typeof value === 'string' && /^[=+\-@]/.test(value) ? "'" + value : value;
}
function header_(sheet) {
  return sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
}
function append_(sheet, record) {
  sheet.appendRow(
    header_(sheet).map(function (h) {
      return cell_(record[h]);
    }),
  );
}
function update_(sheet, record, patch) {
  Object.keys(patch).forEach(function (k) {
    record[k] = patch[k];
  });
  var head = header_(sheet);
  sheet.getRange(record._row, 1, 1, head.length).setValues([
    head.map(function (h) {
      return cell_(record[h]);
    }),
  ]);
}
function audit_(book, actor, action, id, details, opId) {
  append_(tab_(book, TABS.audit, AUDIT_COLUMNS), {
    At: new Date(),
    Actor: actor,
    Action: action,
    'Registration ID': id || '',
    Details: details || '',
    'Operation ID': opId || '',
  });
}
function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}
function nextId_(rows, year) {
  var prefix = 'MAITRI-' + MAITRI.years[year].code + '-';
  var max = 0;
  rows.forEach(function (r) {
    var id = String(r['Registration ID']);
    if (id.indexOf(prefix) === 0) max = Math.max(max, Number(id.slice(prefix.length)) || 0);
  });
  return prefix + ('000' + (max + 1)).slice(-4);
}

/* ── Ledger write (idempotent by submission ID). Call under the script lock. ─────────────────── */

function ingest_(book, year, raw) {
  var sheet = tab_(book, TABS.registrations, REG_COLUMNS);
  var rows = readTab_(sheet);
  var existing = rows.filter(function (r) {
    return r['Response ID'] === raw.responseId;
  })[0];
  if (existing) return existing;
  var rec = normalize_(year, raw);
  rec['Registration ID'] = nextId_(rows, year);
  evaluate_(rec, rows, readTab_(tab_(book, TABS.students, STUDENT_COLUMNS)), counts_(readTab_(tab_(book, TABS.allocations, ALLOCATION_COLUMNS))));
  append_(sheet, rec);
  audit_(book, rec['Verified email'] || 'website', 'SUBMITTED', rec['Registration ID'], rec.Status + (rec.Issues ? ' · ' + rec.Issues : ''), raw.responseId);
  return rec;
}

/* ── Website registration (web app doPost) ──────────────────────────────────────────────────── */

/**
 * The student's Google sign-in, verified by Google's tokeninfo endpoint (signature, expiry) and
 * checked here for this site's OAuth client, a verified email and the issuer.
 */
function verifyGoogle_(idToken) {
  var clientId = PropertiesService.getScriptProperties().getProperty('GOOGLE_CLIENT_ID');
  if (!clientId) throw new Error('GOOGLE_CLIENT_ID script property is not set');
  if (typeof idToken !== 'string' || idToken.length > 4096 || idToken.split('.').length !== 3) return null;
  var response = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken), { muteHttpExceptions: true });
  if (response.getResponseCode() !== 200) return null;
  var claims = JSON.parse(response.getContentText());
  var verified = claims.email_verified === true || claims.email_verified === 'true';
  var issuer = claims.iss === 'https://accounts.google.com' || claims.iss === 'accounts.google.com';
  if (claims.aud !== clientId || !verified || !issuer || Number(claims.exp) * 1000 < Date.now() || !claims.email) return null;
  return { email: String(claims.email).toLowerCase(), name: text_(claims.name, 120) };
}
/** Website answers → the same shape the ledger normaliser reads. */
function toAnswers_(year, a) {
  var out = {};
  out[Q.name] = a.name;
  out[Q.number] = a.number;
  out[Q.branch] = a.branch;
  out[Q.food] = a.food;
  out[Q.residence] = a.residence;
  out[Q.ticket] = MAITRI.years[year].tiers[a.ticket] ? ticketChoice_(year, a.ticket) : '';
  out[Q.phone] = a.phone;
  out[Q.terms] = a.terms === true ? [CHOICES.terms] : [];
  out[Q.privacy] = a.privacy === true ? [CHOICES.privacy] : [];
  out[Q.whatsapp] = a.whatsapp === true ? [CHOICES.whatsapp] : [];
  return out;
}
function refuse_(code, message, extra) {
  var out = { ok: false, code: code, message: message };
  Object.keys(extra || {}).forEach(function (k) {
    out[k] = extra[k];
  });
  return out;
}
/** One registration request from the website. Never confirms a pass: that is an organiser action. */
function register_(body, now) {
  if (!body || typeof body !== 'object' || body.action !== 'register') return refuse_('invalid', 'Invalid request.');
  if (body.website) return refuse_('invalid', 'Invalid request.');
  var year = body.year;
  if (!Object.prototype.hasOwnProperty.call(MAITRI.years, year)) return refuse_('invalid', 'Choose First Year or Second Year.');
  if (typeof body.submissionId !== 'string' || !/^[A-Za-z0-9-]{8,64}$/.test(body.submissionId)) return refuse_('invalid', 'Invalid request.');
  var answers = body.answers && typeof body.answers === 'object' ? body.answers : {};
  var identity = verifyGoogle_(body.idToken);
  if (!identity) return refuse_('auth', 'Your Google sign-in has expired. Sign in again with your college account.');
  if (identity.email.slice(-(MAITRI.domain.length + 1)) !== '@' + MAITRI.domain)
    return refuse_('not_college', 'Sign in with your @' + MAITRI.domain + ' Google account.');
  var cache = CacheService.getScriptCache();
  var limitKey = 'rl:' + identity.email;
  var attempts = Number(cache.get(limitKey) || 0);
  if (attempts >= 10) return refuse_('rate_limited', 'Too many attempts. Wait ten minutes and try again.');
  cache.put(limitKey, String(attempts + 1), 600);
  var raw = { responseId: 'web-' + body.submissionId, submittedAt: now, email: identity.email, answers: toAnswers_(year, answers) };
  var draft = normalize_(year, raw);
  if (draft.Status === STATUS.REJECTED) return refuse_('invalid', draft.Issues);
  if (!draft['Ticket requested'] || !draft['Food preference'] || !draft.Residence || !draft['Full name'] || !draft.Branch)
    return refuse_('invalid', 'Complete every required field.');
  if (!draft['WhatsApp number']) return refuse_('invalid', 'Enter a valid 10-digit WhatsApp number. The organisers use it to coordinate your payment.');
  if (registrationClosed_(now)) return refuse_('closed', 'Registration is closed.');
  return withLock_(function () {
    var book = book_();
    var rows = readTab_(tab_(book, TABS.registrations, REG_COLUMNS));
    var mine = rows.filter(function (r) {
      return r['Response ID'] === raw.responseId || (active_(r) && r['Verified email'] === identity.email);
    })[0];
    if (mine)
      return {
        ok: true,
        duplicate: mine['Response ID'] !== raw.responseId,
        registrationId: mine['Registration ID'],
        status: mine.Status,
        year: mine['Academic year'],
        ticket: mine['Ticket requested'],
        amount: mine['Amount (₹)'],
        message: CONFIRMATION_MESSAGE,
      };
    var counts = counts_(readTab_(tab_(book, TABS.allocations, ALLOCATION_COLUMNS)));
    var y = MAITRI.years[year];
    if (yearFull_(counts, year)) return refuse_('sold_out', 'All ' + y.label + ' passes are allocated.');
    if (answers.ticket === 'early' && counts[year].early >= y.tiers.early.capacity)
      return refuse_('early_sold_out', 'All ' + y.tiers.early.capacity + ' ' + y.label + ' Early Bird passes are sold out.', { regularPrice: y.tiers.regular.price });
    var rec = ingest_(book, year, raw);
    return {
      ok: true,
      registrationId: rec['Registration ID'],
      status: rec.Status,
      year: rec['Academic year'],
      ticket: rec['Ticket requested'],
      amount: rec['Amount (₹)'],
      message: CONFIRMATION_MESSAGE,
    };
  });
}
/** Web app POST. The site sends text/plain JSON (a "simple" request), so browsers send no preflight. */
function doPost(e) {
  var out;
  try {
    out = register_(JSON.parse((e && e.postData && e.postData.contents) || '{}'), new Date());
  } catch (err) {
    console.error(err);
    out = refuse_('error', 'Your registration could not be saved. Please try again in a minute.');
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/* ── Reconciliation (time trigger every 10 minutes, and from the menu) ──────────────────────── */

function reconcileMaitri() {
  return withLock_(function () {
    return reconcile_(book_());
  });
}
/** Repairs a Registrations row whose multi-sheet update was cut off; Allocations wins. */
function reconcile_(book) {
  var fixed = 0;
  var regSheet = tab_(book, TABS.registrations, REG_COLUMNS);
  var allocations = readTab_(tab_(book, TABS.allocations, ALLOCATION_COLUMNS));
  readTab_(regSheet).forEach(function (r) {
    var mine = allocations.filter(function (a) {
      return a['Registration ID'] === r['Registration ID'];
    });
    var live = mine.filter(function (a) {
      return !a['Cancelled at'];
    })[0];
    var patch = null;
    if (live && (r.Status !== STATUS.PAID_CONFIRMED || r.Pass !== 'CONFIRMED' || r['Ticket assigned'] !== live.Tier))
      patch = {
        Status: STATUS.PAID_CONFIRMED,
        Pass: 'CONFIRMED',
        'Offline payment': 'VERIFIED',
        'Ticket assigned': live.Tier,
        'Amount (₹)': live['Amount (₹)'],
        'Confirmed at': live['Confirmed at'],
        'Confirmed by': live['Confirmed by'],
      };
    else if (!live && (r.Status === STATUS.PAID_CONFIRMED || r.Pass === 'CONFIRMED'))
      patch = mine.length
        ? { Status: STATUS.CANCELLED, Pass: 'CANCELLED' }
        : {
            Status: STATUS.AWAITING_OFFLINE_PAYMENT,
            Pass: 'NONE',
            Issues: [r.Issues, 'Marked confirmed without an allocation; confirm again from the dashboard'].filter(String).join('; '),
          };
    if (!patch) return;
    patch['Updated at'] = new Date();
    update_(regSheet, r, patch);
    audit_(book, 'system', 'RECONCILED', r['Registration ID'], JSON.stringify(patch));
    fixed++;
  });
  clearCounts_();
  return { fixed: fixed };
}
function clearCounts_() {
  CacheService.getScriptCache().remove('counts');
}

/* ── Public counter endpoint (web app GET: execute as owner, anyone) ────────────────────────── */

function doGet() {
  var cache = CacheService.getScriptCache();
  var body = cache.get('counts');
  if (!body) {
    try {
      body = JSON.stringify(publicCounts_(readTab_(tab_(book_(), TABS.allocations, ALLOCATION_COLUMNS)), new Date()));
      cache.put('counts', body, 15);
    } catch (err) {
      console.error(err);
      body = JSON.stringify({ ok: false });
    }
  }
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}
