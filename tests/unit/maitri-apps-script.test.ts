// @vitest-environment node
/**
 * Runs the real Google Apps Script files (integrations/google-apps-script) against in-memory
 * Sheets fakes and a fake Google tokeninfo endpoint. Real Google concurrency, quotas and token
 * signatures are not exercised here; docs/GOOGLE-SETUP.md lists the live checks.
 */
import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import { loadGas } from '../helpers/gas';

type Year = 'first' | 'second';
let h: ReturnType<typeof loadGas>;
let seq = 0;

function answers(year: Year, o: Record<string, unknown> = {}) {
  const n = ++seq;
  return {
    name: 'Student ' + n,
    number: String(year === 'first' ? 1613 + (n % 200) : 1401 + (n % 200)),
    branch: 'CSE',
    food: 'Vegetarian',
    residence: 'Hostel',
    ticket: 'early',
    phone: '98765' + String(10000 + n).slice(-5),
    whatsapp: false,
    terms: true,
    privacy: true,
    ...o,
  };
}
/** POSTs exactly what the website sends (text/plain JSON) through doPost. */
function post(body: Record<string, unknown>) {
  const out = h.gas.doPost({ postData: { contents: JSON.stringify(body), type: 'text/plain' } });
  expect(out.mime).toBe('JSON');
  return JSON.parse(out.body);
}
function register(
  year: Year,
  o: Record<string, unknown> = {},
  email?: string,
  extra: Record<string, unknown> = {},
) {
  const a = answers(year, o);
  return post({
    action: 'register',
    year,
    submissionId: randomUUID(),
    idToken: h.token(email ?? 'student' + seq + '@iiitkalyani.ac.in'),
    answers: a,
    website: '',
    ...extra,
  });
}
function rows() {
  return h.book.tab('Registrations').records();
}
function row(id: string) {
  return rows().find((r) => r['Registration ID'] === id)!;
}
function act(action: string, id: string, extra: Record<string, unknown> = {}) {
  return JSON.parse(h.gas.adminAction({ action, id, opId: randomUUID(), ...extra }));
}
function counts() {
  const out = h.gas.doGet();
  expect(out.mime).toBe('JSON');
  return JSON.parse(out.body);
}
/** Eligible, paid and confirmed: one SOLD pass. */
function sell(year: Year, tier: 'early' | 'regular' = 'early') {
  const r = register(year, { ticket: tier });
  expect(r.ok).toBe(true);
  act('approve', r.registrationId);
  return act('confirm', r.registrationId, { paymentVerified: true });
}

beforeEach(() => {
  h = loadGas();
  seq = 0;
  h.props.set('GOOGLE_CLIENT_ID', 'site-client.apps.googleusercontent.com');
  h.gas.setupMaitri();
});

describe('setup', () => {
  it('creates the ledger tabs, protects them and installs one reconciliation trigger (safe to re-run)', () => {
    for (const name of ['Registrations', 'Allocations', 'Audit', 'Students'])
      expect(h.book.getSheetByName(name)).toBeTruthy();
    for (const name of ['Registrations', 'Allocations', 'Audit'])
      expect(h.book.tab(name).protections[0].getEditors()).toEqual([
        'iiitkalyanifreshers@gmail.com',
      ]);
    h.gas.setupMaitri();
    expect(h.triggers).toEqual([{ handler: 'reconcileMaitri', source: 'time' }]);
  });
  it('warns when the Google sign-in client ID is missing', () => {
    h = loadGas();
    h.gas.setupMaitri();
    expect(h.ui.at(-1)).toContain('GOOGLE_CLIENT_ID');
  });
});

describe('website registration (doPost)', () => {
  it('records First and Second Year requests separately, as requests only', () => {
    const a = register('first');
    const b = register('second', { ticket: 'regular' });
    expect(a).toMatchObject({
      ok: true,
      registrationId: 'MAITRI-FY-0001',
      status: 'ELIGIBILITY_PENDING',
      ticket: 'Early Bird',
      amount: 489,
    });
    expect(a.message).toBe(h.gas.CONFIRMATION_MESSAGE);
    expect(b).toMatchObject({
      ok: true,
      registrationId: 'MAITRI-SY-0001',
      ticket: 'Regular',
      amount: 839,
    });
    expect(row('MAITRI-FY-0001')).toMatchObject({
      Form: 'First Year',
      'Verified email': 'student1@iiitkalyani.ac.in',
      Pass: 'NONE',
      'Terms accepted': 'maitri-2026-v3',
    });
    expect(counts().years.first.early).toEqual({
      price: 489,
      capacity: 25,
      sold: 0,
      remaining: 25,
    });
  });
  it('takes the email only from a verified Google sign-in for this site', () => {
    const bad = (claims: Record<string, unknown>) =>
      post({
        action: 'register',
        year: 'first',
        submissionId: randomUUID(),
        idToken: h.token('x@iiitkalyani.ac.in', claims),
        answers: answers('first'),
      });
    expect(bad({ aud: 'someone-else' })).toMatchObject({ ok: false, code: 'auth' });
    expect(bad({ email_verified: 'false' })).toMatchObject({ ok: false, code: 'auth' });
    expect(bad({ iss: 'https://evil.example' })).toMatchObject({ ok: false, code: 'auth' });
    expect(bad({ exp: '1' })).toMatchObject({ ok: false, code: 'auth' });
    expect(
      post({
        action: 'register',
        year: 'first',
        submissionId: randomUUID(),
        idToken: 'not.a.token',
        answers: answers('first'),
      }),
    ).toMatchObject({ code: 'auth' });
    expect(register('first', {}, 'someone@gmail.com')).toMatchObject({
      ok: false,
      code: 'not_college',
    });
    expect(rows()).toHaveLength(0);
  });
  it('refuses registration numbers from the other year and incomplete or unaccepted forms, without writing', () => {
    expect(register('first', { number: '1500' })).toMatchObject({
      ok: false,
      code: 'invalid',
      message: expect.stringContaining('outside 1613–1852'),
    });
    expect(register('second', { number: '1700' }).message).toContain('outside 1401–1612');
    expect(register('first', { number: '16a3' }).code).toBe('invalid');
    expect(register('first', { terms: false }).code).toBe('invalid');
    expect(register('first', { privacy: 'yes' }).code).toBe('invalid');
    expect(register('first', { food: 'Pizza' }).code).toBe('invalid');
    expect(register('first', { ticket: 'vip' }).code).toBe('invalid');
    expect(register('first', { phone: '12345' }).message).toContain('WhatsApp number');
    expect(register('first', { phone: '' }).message).toContain('WhatsApp number');
    expect(post({ action: 'register', year: 'third', submissionId: randomUUID() }).code).toBe(
      'invalid',
    );
    expect(register('first', {}, undefined, { website: 'http://spam.example' }).code).toBe(
      'invalid',
    );
    expect(rows()).toHaveLength(0);
  });
  it('is idempotent: a retried submission or a second visit returns the first registration', () => {
    const body = {
      action: 'register',
      year: 'first',
      submissionId: randomUUID(),
      idToken: h.token('same@iiitkalyani.ac.in'),
      answers: answers('first'),
    };
    const first = post(body);
    expect(post(body)).toEqual({ ...first, duplicate: false });
    const again = register('first', { number: '1800' }, 'same@iiitkalyani.ac.in');
    expect(again).toMatchObject({
      ok: true,
      duplicate: true,
      registrationId: first.registrationId,
    });
    expect(rows()).toHaveLength(1);
  });
  it('flags the same registration number used from another account', () => {
    register('first', { number: '1700' }, 'a@iiitkalyani.ac.in');
    const other = register('first', { number: '1700' }, 'b@iiitkalyani.ac.in');
    expect(row(other.registrationId).Issues).toContain('Possible duplicate of MAITRI-FY-0001');
  });
  it('auto-approves eligibility only on an exact Students roster match', () => {
    const roster = h.book.tab('Students');
    roster.appendRow(['1650', 'ok@iiitkalyani.ac.in', 'Ok', 'First Year']);
    roster.appendRow(['1651', 'owner@iiitkalyani.ac.in', 'Owner', 'First Year']);
    expect(register('first', { number: '1650' }, 'ok@iiitkalyani.ac.in').status).toBe(
      'AWAITING_OFFLINE_PAYMENT',
    );
    const mismatch = register('first', { number: '1651' }, 'other@iiitkalyani.ac.in');
    expect(row(mismatch.registrationId)).toMatchObject({
      Eligibility: 'PENDING',
      Issues: expect.stringContaining('roster'),
    });
  });
  it('always stores the WhatsApp number; joining the WhatsApp group is a separate optional choice', () => {
    const joined = register('first', { whatsapp: true, phone: '98765 43210' });
    expect(row(joined.registrationId)).toMatchObject({
      'WhatsApp number': '+919876543210',
      'WhatsApp group consent': 'Yes',
      'Consent version': 'maitri-whatsapp-group-v2',
    });
    expect(row(joined.registrationId)['Consent at']).toBeTruthy();
    const declined = register('first', { phone: '+91 91234 56789' });
    expect(declined.ok).toBe(true);
    expect(row(declined.registrationId)).toMatchObject({
      'WhatsApp number': '+919123456789',
      'WhatsApp group consent': 'No',
      'Consent at': '',
    });
  });
  it('never turns student-entered text into a formula', () => {
    const r = register('first', {
      name: '=IMPORTXML("https://evil.example","//a")',
      branch: '+CSE',
    });
    expect(row(r.registrationId)['Full name']).toBe('=IMPORTXML("https://evil.example","//a")');
    expect(h.book.tab('Registrations').formulas).toEqual([]);
  });
  it('rate-limits repeated attempts from one account', () => {
    for (let i = 0; i < 10; i++) register('first', { number: '1500' }, 'loop@iiitkalyani.ac.in');
    expect(register('first', {}, 'loop@iiitkalyani.ac.in')).toMatchObject({
      ok: false,
      code: 'rate_limited',
    });
  });
  it('answers malformed bodies with a generic error and no stack details', () => {
    const out = JSON.parse(h.gas.doPost({ postData: { contents: '{not json' } }).body);
    expect(out).toEqual({
      ok: false,
      code: 'error',
      message: expect.stringContaining('could not be saved'),
    });
  });
});

describe('offline payment confirmation and inventory', () => {
  it('counts a pass as SOLD only after an organiser confirms the offline payment', () => {
    const id = register('first').registrationId;
    expect(() => act('confirm', id, { paymentVerified: true })).toThrow(
      'Approve eligibility first',
    );
    act('approve', id);
    expect(counts().years.first.early.sold).toBe(0);
    expect(() => act('confirm', id)).toThrow('verified the offline payment');
    act('confirm', id, { paymentVerified: true });
    expect(row(id)).toMatchObject({
      Status: 'PAID_CONFIRMED',
      Pass: 'CONFIRMED',
      'Offline payment': 'VERIFIED',
      'Ticket assigned': 'Early Bird',
      'Confirmed by': 'iiitkalyanifreshers@gmail.com',
    });
    expect(counts().years.first.early).toMatchObject({ sold: 1, remaining: 24 });
    expect(
      h.book
        .tab('Audit')
        .records()
        .map((a) => a.Action),
    ).toEqual(expect.arrayContaining(['SUBMITTED', 'APPROVE', 'CONFIRM']));
  });
  it('First Year Early Bird sells out at 25/25: new Early Bird requests are refused, no silent upgrade', () => {
    const late = register('first');
    for (let i = 0; i < 25; i++) sell('first');
    expect(counts().years.first).toMatchObject({
      earlySoldOut: true,
      open: true,
      early: { sold: 25, remaining: 0 },
    });
    expect(register('first')).toMatchObject({
      ok: false,
      code: 'early_sold_out',
      regularPrice: 639,
    });
    expect(register('first', { ticket: 'regular' })).toMatchObject({
      ok: true,
      ticket: 'Regular',
      amount: 639,
    });
    act('approve', late.registrationId);
    expect(() => act('confirm', late.registrationId, { paymentVerified: true })).toThrow(
      'sold out (25/25)',
    );
    expect(() =>
      act('confirm', late.registrationId, { paymentVerified: true, tier: 'regular' }),
    ).toThrow('Record their agreement');
    act('confirm', late.registrationId, {
      paymentVerified: true,
      tier: 'regular',
      studentAgreed: true,
    });
    expect(row(late.registrationId)).toMatchObject({
      'Ticket assigned': 'Regular',
      'Amount (₹)': 639,
    });
    expect(counts().years.second.earlySoldOut).toBe(false);
  });
  it('Second Year Early Bird sells out at 10/10', () => {
    for (let i = 0; i < 10; i++) sell('second');
    expect(counts().years.second).toMatchObject({
      earlySoldOut: true,
      early: { sold: 10, remaining: 0 },
      regular: { sold: 0, remaining: 65 },
    });
    expect(register('second')).toMatchObject({ code: 'early_sold_out', regularPrice: 839 });
  });
  it('never exceeds year capacity; a full year refuses new requests', () => {
    for (let i = 0; i < 10; i++) sell('second', 'early');
    for (let i = 0; i < 65; i++) sell('second', 'regular');
    expect(counts().years.second).toMatchObject({ soldOut: true, open: false });
    expect(counts().years.first.open).toBe(true);
    expect(register('second', { ticket: 'regular' })).toMatchObject({
      ok: false,
      code: 'sold_out',
    });
    expect(
      h.book
        .tab('Allocations')
        .records()
        .filter((a) => a.Year === 'Second Year'),
    ).toHaveLength(75);
  });
  it('two organisers confirming the last seat: exactly one allocation, and the lock is never nested', () => {
    for (let i = 0; i < 9; i++) sell('second');
    const a = register('second').registrationId;
    const b = register('second').registrationId;
    for (const id of [a, b]) act('approve', id);
    act('confirm', a, { paymentVerified: true });
    h.props.set('ADMIN_EMAILS', 'second.organiser@gmail.com');
    h.as('second.organiser@gmail.com');
    expect(() => act('confirm', b, { paymentVerified: true })).toThrow('sold out (10/10)');
    expect(counts().years.second.early.sold).toBe(10);
    expect(h.lock()).toEqual({ held: 0, maxHeld: 1 });
  });
  it('a repeated or duplicated confirmation never allocates a second pass', () => {
    const id = register('first').registrationId;
    act('approve', id);
    const request = { action: 'confirm', id, opId: randomUUID(), paymentVerified: true };
    const once = h.gas.adminAction(request);
    expect(h.gas.adminAction(request)).toBe(once);
    expect(act('confirm', id, { paymentVerified: true }).unchanged).toBe(true);
    expect(h.book.tab('Allocations').records()).toHaveLength(1);
  });
  it('refuses a second pass for the same registration number', () => {
    const a = register('first', { number: '1700' }, 'a@iiitkalyani.ac.in').registrationId;
    const b = register('first', { number: '1700' }, 'b@iiitkalyani.ac.in').registrationId;
    for (const id of [a, b]) act('approve', id);
    act('confirm', a, { paymentVerified: true });
    expect(() => act('confirm', b, { paymentVerified: true })).toThrow(
      'already has a confirmed pass',
    );
  });
  it('cancelling a confirmed pass returns it to inventory', () => {
    let last = '';
    for (let i = 0; i < 25; i++) last = sell('first').registration.id;
    expect(() => act('cancel', last)).toThrow('reason');
    act('cancel', last, { note: 'Student withdrew; refund handled offline' });
    expect(row(last)).toMatchObject({ Status: 'CANCELLED', Pass: 'CANCELLED' });
    expect(counts().years.first).toMatchObject({ earlySoldOut: false, early: { sold: 24 } });
    expect(register('first').ok).toBe(true);
  });
  it('reject needs a reason and cannot hide a confirmed pass; notes record the organiser', () => {
    const r = sell('first').registration;
    expect(() => act('reject', r.id, { note: 'x' })).toThrow('Cancel the confirmed pass');
    act('note', r.id, { note: 'Paid in cash to treasurer' });
    expect(row(r.id).Notes).toContain('iiitkalyanifreshers@gmail.com] Paid in cash to treasurer');
  });
});

describe('admin access and public data', () => {
  it('only allowlisted organiser accounts can read or change registrations', () => {
    register('first');
    for (const who of ['', 'student1@iiitkalyani.ac.in', 'random@gmail.com']) {
      h.as(who);
      expect(() => h.gas.adminData()).toThrow('Not authorized');
      expect(() => act('approve', 'MAITRI-FY-0001')).toThrow('Not authorized');
      expect(() => h.gas.setupMaitri()).toThrow('Not authorized');
    }
    h.props.set('ADMIN_EMAILS', ' Treasurer@Gmail.com , ');
    h.as('treasurer@gmail.com');
    const data = JSON.parse(h.gas.adminData());
    expect(data.me).toBe('treasurer@gmail.com');
    expect(data.registrations[0]).toMatchObject({
      id: 'MAITRI-FY-0001',
      status: 'ELIGIBILITY_PENDING',
    });
    expect(data.stats).toMatchObject({
      submitted: 1,
      confirmed: 0,
      firstYear: 1,
      eligibilityPending: 1,
    });
  });
  it('the public counters expose inventory counts only', () => {
    sell('first');
    register('second', { whatsapp: true, phone: '9876543210' });
    const body = h.gas.doGet().body as string;
    expect(Object.keys(JSON.parse(body)).sort()).toEqual([
      'deadline',
      'event',
      'ok',
      'updatedAt',
      'years',
    ]);
    for (const secret of ['@iiitkalyani.ac.in', 'Student', '9876543210', 'MAITRI-FY', 'CSE'])
      expect(body).not.toContain(secret);
  });
  it('a registration response reveals only that student’s own registration', () => {
    register('first', {}, 'a@iiitkalyani.ac.in');
    const mine = register('first', {}, 'b@iiitkalyani.ac.in');
    expect(JSON.stringify(mine)).not.toContain('a@iiitkalyani.ac.in');
    expect(Object.keys(mine).sort()).toEqual([
      'amount',
      'message',
      'ok',
      'registrationId',
      'status',
      'ticket',
      'year',
    ]);
  });
});

describe('recovery', () => {
  it('a confirmation cut off after allocating is repaired by reconciliation', () => {
    const id = register('first').registrationId;
    act('approve', id);
    h.book.tab('Registrations').failNextWrite = true;
    expect(() => act('confirm', id, { paymentVerified: true })).toThrow('timed out');
    expect(h.lock().held).toBe(0);
    expect(row(id).Status).toBe('AWAITING_OFFLINE_PAYMENT');
    expect(counts().years.first.early.sold).toBe(1); // the seat stays reserved: never oversold
    expect(h.gas.reconcileMaitri()).toEqual({ fixed: 1 });
    expect(row(id)).toMatchObject({
      Status: 'PAID_CONFIRMED',
      Pass: 'CONFIRMED',
      'Ticket assigned': 'Early Bird',
    });
  });
  it('a submission whose sheet write fails is not half-recorded and can be retried', () => {
    const body = {
      action: 'register',
      year: 'first',
      submissionId: randomUUID(),
      idToken: h.token('retry@iiitkalyani.ac.in'),
      answers: answers('first'),
    };
    h.book.tab('Registrations').failNextWrite = true;
    expect(post(body)).toMatchObject({ ok: false, code: 'error' });
    expect(h.lock().held).toBe(0);
    expect(post(body)).toMatchObject({ ok: true, registrationId: 'MAITRI-FY-0001' });
    expect(rows()).toHaveLength(1);
  });
  it('a row marked confirmed by hand without an allocation is flagged, not counted', () => {
    const id = register('first').registrationId;
    const sheet = h.book.tab('Registrations');
    const head = sheet.rows[0] as string[];
    sheet.rows[1][head.indexOf('Status')] = 'PAID_CONFIRMED';
    h.gas.reconcileMaitri();
    expect(row(id)).toMatchObject({
      Status: 'AWAITING_OFFLINE_PAYMENT',
      Issues: expect.stringContaining('without an allocation'),
    });
    expect(counts().years.first.early.sold).toBe(0);
  });
});

describe('deadline and pause', () => {
  it('refuses submissions and reports closed counters after the deadline', () => {
    h = loadGas({ now: () => new Date('2026-10-24T00:00:00+05:30') });
    h.props.set('GOOGLE_CLIENT_ID', 'site-client.apps.googleusercontent.com');
    h.gas.setupMaitri();
    expect(register('first')).toMatchObject({ ok: false, code: 'closed' });
    expect(counts().years.first.open).toBe(false);
  });
  it('pausing closes registration until resumed', () => {
    h.gas.pauseRegistration();
    expect(register('first').code).toBe('closed');
    expect(counts().years.second.open).toBe(false);
    h.gas.resumeRegistration();
    expect(register('first').ok).toBe(true);
  });
});

describe('website and Apps Script agree', () => {
  it('prices, capacities, registration-number ranges and deadline match the public event content', async () => {
    const event = (await import('../../apps/web/src/content/events/freshers-party.json')).default;
    const { MAITRI } = loadGas().gas;
    expect(event.registration.type).toBe('website');
    const years = event.registration.years as { year: Year; numbers: number[] }[];
    years.forEach((f, i) => {
      const y = MAITRI.years[f.year];
      const t = event.tickets[i];
      expect(f.numbers).toEqual([y.min, y.max]);
      expect([t.early / 100, t.regular / 100]).toEqual([
        y.tiers.early.price,
        y.tiers.regular.price,
      ]);
      expect([t.allocation, t.capacity]).toEqual([
        y.tiers.early.capacity,
        y.tiers.early.capacity + y.tiers.regular.capacity,
      ]);
    });
    expect(new Date(event.registration.closesAt).getTime()).toBe(
      new Date(MAITRI.deadline).getTime(),
    );
    expect(event.terms.version).toBe(MAITRI.termsVersion);
  });
});
