// @vitest-environment node
import { createHmac, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resetGoogleKeys, verifyGoogleIdToken } from '../../apps/worker/src/google';
import worker, { signEnvelope, toAvailability } from '../../apps/worker/src/index';
import { checkAnswers, checkEmail, MAITRI, registrationMode } from '../../apps/worker/src/rules';

const NOW = Date.parse('2026-10-15T06:00:00Z');
const EMAIL = 'ece25188@iiitkalyani.ac.in';
const secret = 'test-only-key-'.repeat(6);
const answers = {
  name: 'Test Student',
  number: '1450',
  branch: 'ECE',
  food: 'Vegetarian',
  residence: 'Hostel',
  ticket: 'early',
  phone: '98765 43210',
  whatsapp: false,
  terms: true,
  privacy: true,
};
const payload = () => ({
  requestId: randomUUID(),
  email: EMAIL,
  year: 'SECOND',
  policy: 'staging-allowlist',
  termsVersion: MAITRI.termsVersion,
  privacyAccepted: true,
  name: 'Test Student',
  registrationNumber: '1450',
  branch: 'ECE',
  food: 'Vegetarian',
  residency: 'Hosteller',
  tier: 'EARLY',
  whatsappConsent: false,
  whatsappNumber: '+919876543210',
});

class Sheet {
  rows: any[][] = [];
  getLastColumn() {
    return this.rows[0]?.length || 0;
  }
  getLastRow() {
    return this.rows.length;
  }
  getRange(row: number, col: number, n: number, m: number) {
    return {
      getValues: () =>
        this.rows.slice(row - 1, row - 1 + n).map((r) => r.slice(col - 1, col - 1 + m)),
    };
  }
  appendRow(row: any[]) {
    this.rows.push([...row]);
  }
}
function harness() {
  const properties: Record<string, string> = {
    SIGNING_SECRET: secret,
    SHEET_ID: 'test-sheet',
    REGISTRATION_MODE: 'staging',
    STAGING_TEST_EMAILS: EMAIL,
    PRIVATE_IMPORT_READY: 'true',
  };
  const sheets: Record<string, Sheet> = {
    Registrations: new Sheet(),
    Audit: new Sheet(),
    WebsiteIntake: new Sheet(),
    WebsiteAudit: new Sheet(),
    RegistrationControl: new Sheet(),
    TicketAvailability: new Sheet(),
  };
  const cache = new Map();
  let held = false;
  const context: any = vm.createContext({
    console,
    Date,
    Number,
    PropertiesService: {
      getScriptProperties: () => ({ getProperty: (k: string) => properties[k] }),
    },
    Utilities: {
      getUuid: randomUUID,
      computeHmacSha256Signature: (data: string, key: string) => [
        ...createHmac('sha256', key).update(data).digest(),
      ],
    },
    CacheService: {
      getScriptCache: () => ({
        get: (k: string) => cache.get(k),
        put: (k: string, value: string) => cache.set(k, value),
      }),
    },
    SpreadsheetApp: {
      openById: () => ({ getSheetByName: (name: string) => sheets[name] }),
      flush: () => {},
    },
    LockService: {
      getScriptLock: () => ({
        tryLock: () => {
          if (held) return false;
          held = true;
          return true;
        },
        releaseLock: () => {
          held = false;
        },
      }),
    },
  });
  vm.runInContext(fs.readFileSync('integrations/apps-script-intake/Code.gs', 'utf8'), context);
  for (const name of ['Registrations', 'WebsiteIntake'])
    sheets[name].rows.push([...context.REGISTRATION_HEADERS]);
  for (const name of ['Audit', 'WebsiteAudit']) sheets[name].rows.push([...context.AUDIT_HEADERS]);
  sheets.RegistrationControl.rows.push(
    [...context.CONTROL_HEADERS],
    [
      new Date(NOW),
      'OPENED',
      'iiitkalyanifreshers@gmail.com',
      'OPEN',
      MAITRI.deadline,
      'STAGING',
      randomUUID(),
    ],
  );
  const send = async (p: any, time = NOW) =>
    context.intake_(JSON.stringify(await signEnvelope(secret, p, time)), NOW);
  sheets.TicketAvailability.rows.push(
    [...context.TICKET_SALES_HEADERS],
    ...['FIRST', 'SECOND'].map((year) => [
      new Date(NOW),
      'TEST_POLICY',
      'iiitkalyanifreshers@gmail.com',
      year,
      'OPEN',
      'OPEN',
      randomUUID(),
    ]),
  );
  return {
    context,
    properties,
    sheets,
    send,
    setLocked: () => {
      held = true;
    },
  };
}

beforeEach(() => {
  vi.restoreAllMocks();
  resetGoogleKeys();
});

describe('native intake and private import', () => {
  it('normalizes whitespace in actual payment-status fields without changing ledger rows', async () => {
    const h = harness();
    const row = Array(22).fill('');
    row[2] = 'FIRST';
    row[12] = 'EARLY ';
    row[14] = 'APPROVED ';
    row[15] = 'VERIFIED_OFFLINE';
    row[16] = 'PAID_CONFIRMED';
    h.sheets.Registrations.rows.push(row);
    const before = JSON.stringify(h.sheets.Registrations.rows);
    const result = await h.send({ action: 'counts' });
    expect(result.FIRST.EARLY.sold).toBe(1);
    expect(JSON.stringify(h.sheets.Registrations.rows)).toBe(before);
    row[15] = 'UNVERIFIED';
    expect(() =>
      h.context.publicCounts_(h.context.PropertiesService.getScriptProperties(), NOW),
    ).toThrow(/Inconsistent/);
  });
  it('keeps confirmed payment reservations counted through eligibility review without approving or changing records', async () => {
    const h = harness();
    for (const eligibility of ['', 'PENDING_REVIEW', 'APPROVED', 'REJECTED']) {
      const row = Array(22).fill('');
      row[2] = 'FIRST';
      row[12] = 'REGULAR';
      row[14] = eligibility;
      row[15] = 'VERIFIED_OFFLINE';
      row[16] = 'PAID_CONFIRMED';
      h.sheets.Registrations.rows.push(row);
    }
    const before = JSON.stringify(h.sheets.Registrations.rows);
    const counts = await h.send({ action: 'counts' });
    expect(counts).toMatchObject({ ok: true, totalSold: 4, FIRST: { REGULAR: { sold: 4 } } });
    expect(JSON.stringify(h.sheets.Registrations.rows)).toBe(before);
    h.sheets.Registrations.rows[4][16] = 'REJECTED';
    expect(
      h.context.publicCounts_(h.context.PropertiesService.getScriptProperties(), NOW).FIRST.REGULAR
        .sold,
    ).toBe(3);
  });
  it('enforces fresh audited tier closure without inventing sales and preserves accepted-request retries', async () => {
    const h = harness();
    const first = payload();
    const saved = await h.send(first);
    h.sheets.TicketAvailability.rows[1][4] = 'CLOSED';
    h.sheets.TicketAvailability.rows[2][4] = 'CLOSED';
    expect(
      await h.send({
        ...payload(),
        email: 'cse25180@iiitkalyani.ac.in',
        registrationNumber: '1451',
      }),
    ).toMatchObject({ code: 'NOT_ELIGIBLE' });
    h.properties.STAGING_TEST_EMAILS += ',cse25180@iiitkalyani.ac.in';
    expect(
      await h.send({
        ...payload(),
        email: 'cse25180@iiitkalyani.ac.in',
        registrationNumber: '1451',
      }),
    ).toMatchObject({ code: 'EARLY_SOLD_OUT' });
    expect(await h.send(first)).toMatchObject({
      registrationId: saved.registrationId,
      replay: true,
    });
    expect(
      await h.send({
        ...payload(),
        email: 'cse25180@iiitkalyani.ac.in',
        registrationNumber: '1451',
        tier: 'REGULAR',
      }),
    ).toMatchObject({ ok: true });
    const result = await h.send({ action: 'counts' });
    result.updatedAt = new Date().toISOString();
    expect(result.SECOND.EARLY.sold).toBe(0);
    expect(toAvailability(result, 'staging').years.second).toMatchObject({
      earlySoldOut: true,
      early: { sold: 0, remaining: 10, salesOpen: false },
      regular: { salesOpen: true },
    });
    h.sheets.RegistrationControl.rows[1][3] = 'CLOSED';
    expect(await h.send({ ...payload(), tier: 'REGULAR' })).toMatchObject({ code: 'CLOSED' });
    expect(await h.send(payload())).toMatchObject({ code: 'CLOSED' });
    h.sheets.RegistrationControl.rows[1][3] = 'OPEN';
    h.sheets.TicketAvailability.rows = [];
    expect(
      await h.send({
        ...payload(),
        email: 'cse25181@iiitkalyani.ac.in',
        registrationNumber: '1452',
      }),
    ).not.toMatchObject({ ok: true });
  });
  it('enforces fresh shared closure even when counts are cached, preserving existing rows', async () => {
    const h = harness();
    await h.send(payload());
    expect((await h.send({ action: 'counts' })).control.status).toBe('OPEN');
    h.sheets.RegistrationControl.rows.push([
      new Date(NOW),
      'CLOSED',
      'iiitkalyanifreshers@gmail.com',
      'CLOSED',
      MAITRI.deadline,
      'STAGING',
      randomUUID(),
    ]);
    expect((await h.send({ action: 'counts' })).control.status).toBe('CLOSED');
    expect(await h.send(payload())).toMatchObject({ code: 'CLOSED' });
    expect(h.sheets.WebsiteIntake.rows).toHaveLength(2);
    h.sheets.RegistrationControl.rows[2][3] = 'OPEN';
    expect(await h.send(payload())).toMatchObject({ code: 'ALREADY_REGISTERED' });
  });
  it('fails closed for missing or tampered shared state and at the deadline', async () => {
    const h = harness();
    h.sheets.RegistrationControl.rows = [];
    expect(await h.send(payload())).toMatchObject({ code: 'CLOSED' });
    const h2 = harness();
    h2.sheets.RegistrationControl.rows[1][2] = 'stranger@example.com';
    expect(await h2.send(payload())).toMatchObject({ code: 'CLOSED' });
    expect(
      h2.context.registrationControl_(
        h2.context.PropertiesService.getScriptProperties(),
        Date.parse(MAITRI.deadline),
      ),
    ).toMatchObject({ status: 'CLOSED' });
    const h3 = harness();
    expect(
      h3.context.registrationControl_(
        h3.context.PropertiesService.getScriptProperties(),
        Date.parse(MAITRI.deadline),
      ),
    ).toMatchObject({ status: 'CLOSED' });
  });
  it('has exactly the agreed rules and 22-column schema', () => {
    const h = harness();
    const { $comment: _, eligibility, ...rest } = MAITRI;
    const { $batchComment: __, ...policy } = eligibility;
    expect(JSON.parse(JSON.stringify(h.context.INTAKE))).toEqual({ ...rest, eligibility: policy });
    expect(h.context.REGISTRATION_HEADERS).toHaveLength(22);
  });
  it('writes pending requests only to the C inbox, never A ledger or sold counts', async () => {
    const h = harness();
    const r = await h.send(payload());
    expect(r).toMatchObject({ ok: true, status: 'SUBMITTED' });
    expect(h.sheets.WebsiteIntake.rows).toHaveLength(2);
    expect(h.sheets.Registrations.rows).toHaveLength(1);
    expect(h.sheets.WebsiteIntake.rows[1].slice(12, 17)).toEqual([
      '',
      '',
      'PENDING_REVIEW',
      'NOT_VERIFIED',
      'SUBMITTED',
    ]);
    expect((await h.send({ action: 'counts' })).totalSold).toBe(0);
  });
  it('retries once; refuses new IDs for the same email and duplicate numbers', async () => {
    const h = harness();
    const p = payload();
    const first = await h.send(p);
    expect(await h.send(p)).toMatchObject({
      ok: true,
      registrationId: first.registrationId,
      replay: true,
    });
    expect(await h.send({ ...p, requestId: randomUUID() })).toMatchObject({
      code: 'ALREADY_REGISTERED',
    });
    h.properties.STAGING_TEST_EMAILS += ',cse25188@iiitkalyani.ac.in';
    expect(
      await h.send({ ...p, requestId: randomUUID(), email: 'cse25188@iiitkalyani.ac.in' }),
    ).toMatchObject({ code: 'NUMBER_REGISTERED' });
    expect(h.sheets.WebsiteIntake.rows).toHaveLength(2);
  });
  it('rejects changed answers under an existing request ID', async () => {
    const h = harness();
    const p = payload();
    await h.send(p);
    expect(await h.send({ ...p, tier: 'REGULAR' })).toMatchObject({ code: 'IDEMPOTENCY_CONFLICT' });
  });
  it('serializes concurrent retries and unique emails claiming the same number', async () => {
    const h = harness();
    const p = payload();
    const results = await Promise.all(Array.from({ length: 8 }, () => h.send(p)));
    expect(results.every((r) => r.ok)).toBe(true);
    expect(h.sheets.WebsiteIntake.rows).toHaveLength(2);
    const h2 = harness();
    h2.properties.STAGING_TEST_EMAILS = Array.from(
      { length: 8 },
      (_, i) => `ece25${String(180 + i).padStart(3, '0')}@iiitkalyani.ac.in`,
    ).join(',');
    const race = await Promise.all(
      h2.properties.STAGING_TEST_EMAILS.split(',').map((email) => h2.send({ ...payload(), email })),
    );
    expect(race.filter((r) => r.ok)).toHaveLength(1);
    expect(race.filter((r) => r.code === 'NUMBER_REGISTERED')).toHaveLength(7);
  });
  it('fails closed on a busy lock, schema drift and a missing private importer', async () => {
    const h = harness();
    h.setLocked();
    expect(await h.send(payload())).toMatchObject({ code: 'UNAVAILABLE' });
    const h2 = harness();
    h2.sheets.Registrations.rows[0][0] = 'Wrong';
    expect(await h2.send(payload())).toMatchObject({ code: 'UNAVAILABLE' });
    const h3 = harness();
    delete h3.properties.PRIVATE_IMPORT_READY;
    expect(await h3.send(payload())).toMatchObject({ code: 'CLOSED' });
  });
  it('refuses missing or forged signatures, expired envelopes and nonce replay', async () => {
    const h = harness();
    expect(h.context.intake_(JSON.stringify(payload()), NOW)).toMatchObject({
      code: 'UNAUTHORIZED',
    });
    const e = await signEnvelope(secret, payload(), NOW);
    expect(h.context.intake_(JSON.stringify({ ...e, sig: '0'.repeat(64) }), NOW)).toMatchObject({
      code: 'UNAUTHORIZED',
    });
    expect(await h.send(payload(), NOW - 600000)).toMatchObject({ code: 'EXPIRED' });
    expect(h.context.intake_(JSON.stringify(e), NOW)).toMatchObject({ ok: true });
    expect(h.context.intake_(JSON.stringify(e), NOW)).toMatchObject({ code: 'REPLAYED' });
  });
  it('enforces confirmed prefix and serial boundaries in both backends', () => {
    const h = harness();
    for (const prefix of ['ece', 'cse', 'cscy', 'csai']) {
      for (const [year, first, last, outside] of [
        ['FIRST', '26001', '26202', '26203'],
        ['SECOND', '25001', '25212', '25213'],
      ] as const) {
        for (const suffix of [first, last]) {
          const email = `${prefix}${suffix}@iiitkalyani.ac.in`;
          expect(checkEmail(email, year).ok).toBe(true);
          expect(h.context.checkEmail_(email, year).ok).toBe(true);
        }
        const email = `${prefix}${outside}@iiitkalyani.ac.in`;
        expect(checkEmail(email, year).ok).toBe(false);
        expect(h.context.checkEmail_(email, year).ok).toBe(false);
      }
    }
    for (const email of [
      'other25188@iiitkalyani.ac.in',
      'ece25000@iiitkalyani.ac.in',
      'ece25188@evil.test',
    ]) {
      expect(checkEmail(email, 'SECOND').ok).toBe(false);
      expect(h.context.checkEmail_(email, 'SECOND').ok).toBe(false);
    }
  });
  it('restricts one-time production intake setup to the owner and configured public audience', () => {
    const h = harness();
    h.context.Session = { getActiveUser: () => ({ getEmail: () => 'student@iiitkalyani.ac.in' }) };
    expect(() => h.context.configureProductionIntake()).toThrow(/Unauthorized/);
    h.context.Session = {
      getActiveUser: () => ({ getEmail: () => 'iiitkalyanifreshers@gmail.com' }),
    };
    expect(() => h.context.configureProductionIntake()).toThrow(/not configured/);
    h.sheets.RegistrationControl.rows[1][5] = 'PUBLIC';
    h.context.PropertiesService.getScriptProperties = () => ({
      getProperty: (key: string) => h.properties[key],
      setProperty: (key: string, value: string) => {
        h.properties[key] = value;
      },
    });
    h.context.configureProductionIntake();
    expect(h.properties.REGISTRATION_MODE).toBe('open');
    expect(h.properties.STAGING_TEST_EMAILS).toBe('');
  });
  it('accepts public registrations only while the shared administrator state is open', async () => {
    const h = harness();
    h.properties.REGISTRATION_MODE = 'open';
    h.properties.STAGING_TEST_EMAILS = '';
    h.sheets.RegistrationControl.rows[1][5] = 'PUBLIC';
    expect(await h.send({ ...payload(), policy: 'batch' })).toMatchObject({ ok: true });
    h.sheets.RegistrationControl.rows[1][3] = 'CLOSED';
    expect(await h.send({ ...payload(), requestId: randomUUID(), policy: 'batch' })).toMatchObject({
      code: 'CLOSED',
    });
    expect(h.sheets.WebsiteIntake.rows).toHaveLength(2);
  });
  it('requires its own allowlist and refuses public activation with unconfirmed ranges', async () => {
    const h = harness();
    h.properties.STAGING_TEST_EMAILS = '';
    expect(await h.send(payload())).toMatchObject({ code: 'NOT_ELIGIBLE' });
    h.properties.REGISTRATION_MODE = 'open';
    h.context.INTAKE.eligibility.confirmed = false;
    h.sheets.RegistrationControl.rows[1][5] = 'PUBLIC';
    expect(await h.send({ ...payload(), policy: 'batch' })).toMatchObject({ code: 'NOT_ELIGIBLE' });
    expect(registrationMode('open', NOW)).toBe('open');
    expect(registrationMode('staging', Date.parse(MAITRI.deadline) + 1)).toBe('closed');
  });
  it('protects formula cells, keeps the required number when group consent is declined, records opt-in only', async () => {
    const h = harness();
    await h.send({ ...payload(), name: '=IMPORTXML("x")', whatsappNumber: '+919876543210' });
    expect(h.sheets.WebsiteIntake.rows[1][3]).toMatch(/^'=/);
    // Column J keeps the number (escaped so Sheets stores text); column K records the declined group.
    expect(h.sheets.WebsiteIntake.rows[1][9]).toBe("'+919876543210");
    expect(h.sheets.WebsiteIntake.rows[1][10]).toBe('NO');
    expect(h.sheets.WebsiteIntake.rows[1].slice(20)).toEqual(['', '']);
    const h2 = harness();
    const p = { ...payload(), whatsappConsent: true, whatsappNumber: '+919876543210' };
    await h2.send(p);
    // Sheets strips the leading formula-escape apostrophe when reading text back.
    h2.sheets.WebsiteIntake.rows[1][9] = p.whatsappNumber;
    expect(await h2.send(p)).toMatchObject({ ok: true, replay: true });
  });
  it.each([
    ['EARLY', 10, 'EARLY_SOLD_OUT'],
    ['REGULAR', 65, 'SOLD_OUT'],
  ])('refuses a full %s tier', async (tier, count, code) => {
    const h = harness();
    for (let i = 0; i < Number(count); i++) {
      const row = Array(22).fill('');
      row[0] = `existing-${i}`;
      row[2] = 'SECOND';
      row[4] = `sold${i}@iiitkalyani.ac.in`;
      row[5] = '1401';
      row[12] = tier;
      row[14] = 'APPROVED';
      row[15] = 'VERIFIED_OFFLINE';
      row[16] = 'PAID_CONFIRMED';
      h.sheets.Registrations.rows.push(row);
    }
    expect(await h.send({ ...payload(), tier })).toMatchObject({ code });
    expect((await h.send({ action: 'counts' })).totalSold).toBe(count);
  });
  it('imports under A lock, recovers audit and refuses conflicts without touching C rows', async () => {
    const h = harness();
    await h.send(payload());
    let locked = false;
    Object.assign(h.context, {
      HEADERS: h.context.REGISTRATION_HEADERS,
      checkAdmin: () => 'admin',
      withLock: (fn: () => any) => {
        locked = true;
        try {
          return fn();
        } finally {
          locked = false;
        }
      },
      spreadsheet: () => ({ getSheetByName: (n: string) => h.sheets[n] }),
      registrations: () => h.sheets.Registrations,
      records: () => h.sheets.Registrations.rows.slice(1),
      validNumber: () => true,
      validEmail: () => true,
      safeText: h.context.cell_,
      logAction: (action: string, id: string, actor: string, detail: string) => {
        expect(locked).toBe(true);
        h.sheets.Audit.appendRow([new Date(), action, id, actor, detail]);
      },
    });
    vm.runInContext(
      fs.readFileSync('integrations/apps-script-intake/PrivateImport.gs', 'utf8'),
      h.context,
    );
    expect(h.context.importWebsiteRequests()).toMatchObject({ imported: 1 });
    expect(h.context.importWebsiteRequests()).toMatchObject({ imported: 0 });
    h.sheets.Audit.rows = [h.sheets.Audit.rows[0]];
    h.context.importWebsiteRequests();
    expect(h.sheets.Audit.rows).toHaveLength(2);
    const conflicting = [...h.sheets.WebsiteIntake.rows[1]];
    conflicting[0] = 'MAI-ABCDEF123456';
    conflicting[1] = 'WEB-' + randomUUID();
    h.sheets.WebsiteIntake.rows.push(conflicting);
    expect(h.context.importWebsiteRequests()).toMatchObject({ imported: 0 });
    expect(h.sheets.Registrations.rows).toHaveLength(2);
    expect(h.sheets.Audit.rows.at(-1)?.[1]).toBe('WEBSITE_IMPORT_CONFLICT');
  });
});

describe('deadline, scheduled import and lock-free counts', () => {
  it('closes at 23 October 2026, 11:59 PM IST in the Worker and in Script C', async () => {
    const deadline = Date.parse(MAITRI.deadline);
    expect(new Date(deadline).toISOString()).toBe('2026-10-23T18:29:00.000Z');
    expect(registrationMode('staging', deadline - 60000)).toBe('staging');
    expect(registrationMode('staging', deadline)).toBe('staging');
    expect(registrationMode('staging', deadline + 1)).toBe('closed');
    const h = harness();
    const before = await signEnvelope(secret, payload(), deadline - 1000);
    expect(h.context.intake_(JSON.stringify(before), deadline - 1000)).toMatchObject({ ok: true });
    const after = await signEnvelope(secret, payload(), deadline + 1000);
    expect(h.context.intake_(JSON.stringify(after), deadline + 1000)).toMatchObject({
      code: 'CLOSED',
    });
    vi.useFakeTimers({ now: deadline + 1000, toFake: ['Date'] });
    try {
      const response = await worker.fetch(
        new Request('https://preview.test/api/registrations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ year: 'SECOND', requestId: randomUUID(), idToken: 'x', answers }),
        }),
        { REGISTRATION_MODE: 'staging' },
      );
      expect(response.status).toBe(403);
      expect(await response.json()).toMatchObject({
        code: 'CLOSED',
        reason: 'DEADLINE',
        message: 'Registration for RUBARU: MAITRI closed on 23 October 2026 at 11:59 PM IST.',
      });
    } finally {
      vi.useRealTimers();
    }
  });
  it('consumes a write nonce only under the lock: a busy lock does not burn it, a replay is refused', async () => {
    const h = harness();
    const envelope = JSON.stringify(await signEnvelope(secret, payload(), NOW));
    h.setLocked();
    expect(h.context.intake_(envelope, NOW)).toMatchObject({ code: 'UNAVAILABLE' });
    h.context.LockService.getScriptLock().releaseLock();
    expect(h.context.intake_(envelope, NOW)).toMatchObject({ ok: true });
    expect(h.context.intake_(envelope, NOW)).toMatchObject({ code: 'REPLAYED' });
    expect(h.sheets.WebsiteIntake.rows).toHaveLength(2);
  });
  it('serves signed count reads even while a registration holds the lock', async () => {
    const h = harness();
    h.setLocked();
    expect(await h.send({ action: 'counts' })).toMatchObject({ ok: true, totalSold: 0 });
    expect(h.context.intake_(JSON.stringify({ action: 'counts' }), NOW)).toMatchObject({
      code: 'UNAUTHORIZED',
    });
  });
  function importer(
    h: ReturnType<typeof harness>,
    effectiveUser = 'iiitkalyanifreshers@gmail.com',
  ) {
    Object.assign(h.context, {
      HEADERS: h.context.REGISTRATION_HEADERS,
      checkAdmin: () => {
        throw new Error('checkAdmin is interactive only');
      },
      Session: { getEffectiveUser: () => ({ getEmail: () => effectiveUser }) },
      withLock: (fn: () => any) => fn(),
      spreadsheet: () => ({ getSheetByName: (n: string) => h.sheets[n] }),
      registrations: () => h.sheets.Registrations,
      records: () => h.sheets.Registrations.rows.slice(1),
      validNumber: () => true,
      validEmail: () => true,
      safeText: h.context.cell_,
      logAction: (action: string, id: string, actor: string, detail: string) =>
        h.sheets.Audit.appendRow([new Date(), action, id, actor, detail]),
      ScriptApp: { getProjectTriggers: () => [] },
    });
    vm.runInContext(
      fs.readFileSync('integrations/apps-script-intake/PrivateImport.gs', 'utf8'),
      h.context,
    );
  }
  it('the time-driven import runs as the admin without the interactive admin check', async () => {
    const h = harness();
    await h.send(payload());
    importer(h);
    expect(h.context.importWebsiteRequestsScheduled()).toEqual({ imported: 1 });
    expect(h.sheets.Audit.rows.at(-1)?.[3]).toBe('iiitkalyanifreshers@gmail.com (scheduled)');
    const other = harness();
    await other.send(payload());
    importer(other, 'someone@gmail.com');
    expect(() => other.context.importWebsiteRequestsScheduled()).toThrow('must run as');
    expect(other.sheets.Registrations.rows).toHaveLength(1);
  });
  it('reports an invalid intake row once and still imports the valid rows after it', async () => {
    const h = harness();
    await h.send(payload());
    const bad = [...h.sheets.WebsiteIntake.rows[1]];
    h.sheets.WebsiteIntake.rows.splice(
      1,
      0,
      [...bad.slice(0, 16), 'PAID_CONFIRMED', ...bad.slice(17)].map((v, i) =>
        i === 0 ? 'MAI-BADROW000000' : i === 1 ? 'WEB-' + randomUUID() : v,
      ),
    );
    importer(h);
    expect(h.context.importWebsiteRequestsScheduled()).toEqual({ imported: 1 });
    expect(h.context.importWebsiteRequestsScheduled()).toEqual({ imported: 0 });
    const invalid = h.sheets.Audit.rows.filter((r) => r[1] === 'WEBSITE_IMPORT_INVALID');
    expect(invalid).toHaveLength(1);
    expect(h.sheets.Registrations.rows.map((r) => r[16])).not.toContain('PAID_CONFIRMED');
  });
});

describe('WhatsApp number required, group consent optional', () => {
  it('the Worker requires a valid number in both years, accepts 10-digit and +91 forms, and keeps it without consent', () => {
    for (const year of ['FIRST', 'SECOND'] as const) {
      const number = year === 'FIRST' ? '1700' : '1450';
      for (const phone of ['', '   ', '98765', 'abcdefghij', '+1 5551234567'])
        expect(checkAnswers(year, { ...answers, number, phone })).toMatchObject({
          ok: false,
          message: 'Please enter a valid 10-digit WhatsApp number.',
        });
      for (const [phone, whatsapp] of [
        ['9876543210', false],
        ['+91 98765 43210', false],
        ['09876543210', true],
      ] as const) {
        const out = checkAnswers(year, { ...answers, number, phone, whatsapp });
        expect(out).toMatchObject({
          ok: true,
          value: { whatsappNumber: '+919876543210', whatsappConsent: whatsapp },
        });
      }
    }
  });
  it('Script C refuses a missing or malformed number even when the Worker is bypassed', async () => {
    const h = harness();
    for (const whatsappNumber of ['', '9876543210', '+91123', '+919876543210x'])
      expect(await h.send({ ...payload(), whatsappNumber })).toMatchObject({
        code: 'INVALID',
        message: 'Please enter a valid 10-digit WhatsApp number.',
      });
    expect(h.sheets.WebsiteIntake.rows).toHaveLength(1);
    expect(await h.send({ ...payload(), whatsappConsent: true })).toMatchObject({ ok: true });
    expect(h.sheets.WebsiteIntake.rows[1].slice(9, 11)).toEqual(["'+919876543210", 'YES']);
    expect(h.sheets.WebsiteIntake.rows[1][20]).toBe(MAITRI.whatsappConsentVersion);
  });
  it('the Script A importer accepts a valid number with consent NO and refuses a missing number', async () => {
    const h = harness();
    await h.send(payload());
    // Sheets returns the text value without the formula-escape apostrophe.
    h.sheets.WebsiteIntake.rows[1][9] = '+919876543210';
    const blank = [...h.sheets.WebsiteIntake.rows[1]];
    blank[0] = 'MAI-NOPHONE00000';
    blank[1] = 'WEB-' + randomUUID();
    blank[4] = 'other@iiitkalyani.ac.in';
    blank[5] = '1451';
    blank[9] = '';
    h.sheets.WebsiteIntake.rows.push(blank);
    Object.assign(h.context, {
      HEADERS: h.context.REGISTRATION_HEADERS,
      checkAdmin: () => 'admin',
      withLock: (fn: () => any) => fn(),
      spreadsheet: () => ({ getSheetByName: (n: string) => h.sheets[n] }),
      registrations: () => h.sheets.Registrations,
      records: () => h.sheets.Registrations.rows.slice(1),
      validNumber: () => true,
      validEmail: () => true,
      safeText: h.context.cell_,
      logAction: (action: string, id: string, actor: string, detail: string) =>
        h.sheets.Audit.appendRow([new Date(), action, id, actor, detail]),
    });
    vm.runInContext(
      fs.readFileSync('integrations/apps-script-intake/PrivateImport.gs', 'utf8'),
      h.context,
    );
    expect(h.context.importWebsiteRequests()).toEqual({ imported: 1 });
    expect(h.sheets.Registrations.rows[1].slice(9, 11)).toEqual(["'+919876543210", 'NO']);
    expect(
      h.sheets.Audit.rows.filter((r) => r[1] === 'WEBSITE_IMPORT_INVALID').map((r) => r[2]),
    ).toEqual(['MAI-NOPHONE00000']);
  });
});

describe('Worker identity and server guards', () => {
  it('redirects only the approved www hostname to HTTPS apex, preserving path and query', async () => {
    const result = await worker.fetch(
      new Request('https://www.rubaruiiitkalyani.live/events/?year=second'),
      {},
    );
    expect(result.status).toBe(308);
    expect(result.headers.get('Location')).toBe(
      'https://rubaruiiitkalyani.live/events/?year=second',
    );
  });
  it('uses shared admin state for configuration and fails closed on control outages', async () => {
    const h = harness();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url, init) => Response.json(h.context.intake_(String(init?.body), Date.now()))),
    );
    const config = () =>
      worker.fetch(new Request('https://preview.test/api/config'), env).then((r) => r.json());
    expect(await config()).toMatchObject({ mode: 'staging' });
    h.sheets.RegistrationControl.rows[1][3] = 'CLOSED';
    expect(await config()).toMatchObject({ mode: 'closed' });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw Error('offline');
      }),
    );
    expect(await config()).toMatchObject({ mode: 'closed' });
    vi.unstubAllGlobals();
  });
  async function google(claims: Record<string, unknown> = {}) {
    const pair = await crypto.subtle.generateKey(
      {
        name: 'RSASSA-PKCS1-v1_5',
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: 'SHA-256',
      },
      true,
      ['sign', 'verify'],
    );
    const jwk = { ...(await crypto.subtle.exportKey('jwk', pair.publicKey)), kid: 'test-key' };
    const header = Buffer.from(JSON.stringify({ alg: 'RS256', kid: jwk.kid })).toString(
      'base64url',
    );
    const body = Buffer.from(
      JSON.stringify({
        iss: 'https://accounts.google.com',
        aud: 'test-client',
        sub: '123',
        email: EMAIL,
        hd: 'iiitkalyani.ac.in',
        email_verified: true,
        iat: Date.now() / 1000,
        exp: Date.now() / 1000 + 3600,
        ...claims,
      }),
    ).toString('base64url');
    const content = header + '.' + body;
    const sig = await crypto.subtle.sign(
      'RSASSA-PKCS1-v1_5',
      pair.privateKey,
      new TextEncoder().encode(content),
    );
    return { token: content + '.' + Buffer.from(sig).toString('base64url'), jwk };
  }
  const request = (token: string, requestId = randomUUID()) =>
    new Request('https://preview.test/api/registrations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://preview.test' },
      body: JSON.stringify({ year: 'SECOND', requestId, idToken: token, answers }),
    });
  const env = {
    GOOGLE_CLIENT_ID: 'test-client',
    REGISTRATION_MODE: 'staging',
    STAGING_TEST_EMAILS: EMAIL,
    SCRIPT_C_URL: 'https://script.google.com/macros/s/test/exec',
    SCRIPT_C_SIGNING_SECRET: secret,
  };

  it.each([
    { aud: 'foreign' },
    { hd: undefined },
    { email_verified: false },
    { exp: 1 },
    { iss: 'evil' },
    { sub: '' },
    { azp: 'foreign' },
  ])('rejects invalid signed Google claims %j', async (claims) => {
    const g = await google(claims);
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ keys: [g.jwk] })),
    );
    expect(await verifyGoogleIdToken(g.token, 'test-client')).toBeNull();
    vi.unstubAllGlobals();
  });
  it('verifies real RSA signatures, then signs intake; concurrent duplicate requests append once', async () => {
    const h = harness();
    const g = await google();
    const id = randomUUID();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, init) =>
        String(url).includes('googleapis.com')
          ? Response.json({ keys: [g.jwk] })
          : Response.json(h.context.intake_(String(init?.body), Date.now())),
      ),
    );
    const result = await Promise.all(
      Array.from({ length: 6 }, () =>
        worker.fetch(request(g.token, id), env).then((r) => r.json()),
      ),
    );
    expect(result.every((r: any) => r.ok)).toBe(true);
    expect(h.sheets.WebsiteIntake.rows).toHaveLength(2);
    vi.unstubAllGlobals();
  });
  it('rejects direct stale Early Bird API submissions and returns the Regular price', async () => {
    const h = harness();
    h.sheets.TicketAvailability.rows[2][4] = 'CLOSED';
    const g = await google();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, init) =>
        String(url).includes('googleapis.com')
          ? Response.json({ keys: [g.jwk] })
          : Response.json(h.context.intake_(String(init?.body), Date.now())),
      ),
    );
    const response = await worker.fetch(request(g.token), env);
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ code: 'EARLY_SOLD_OUT', regularPrice: 839 });
    expect(h.sheets.WebsiteIntake.rows).toHaveLength(1);
    vi.unstubAllGlobals();
  });
  it('empty staging allowlist denies a verified student', async () => {
    const g = await google();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ keys: [g.jwk] })),
    );
    expect(
      await (await worker.fetch(request(g.token), { ...env, STAGING_TEST_EMAILS: '' })).json(),
    ).toMatchObject({ code: 'NOT_ELIGIBLE' });
    vi.unstubAllGlobals();
  });
  it('refuses invalid JSON, cross-origin, oversized requests and closed public mode', async () => {
    expect((await worker.fetch(request('x'), { ...env, REGISTRATION_MODE: 'closed' })).status).toBe(
      403,
    );
    for (const [body, origin] of [
      ['{', 'https://preview.test'],
      ['x'.repeat(9000), 'https://preview.test'],
      ['{}', 'https://evil.test'],
    ]) {
      const r = new Request('https://preview.test/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: origin },
        body,
      });
      expect((await worker.fetch(r, env)).status).toBe(400);
    }
  });
  it('rejects wrong-year email, ranges, prototype values and missing consent', () => {
    expect(checkEmail(EMAIL, 'FIRST')).toMatchObject({ ok: false });
    expect(checkEmail(EMAIL, 'SECOND')).toMatchObject({ ok: true });
    for (const change of [
      { number: '1613' },
      { food: '__proto__' },
      { residence: 'constructor' },
      { terms: false },
      { phone: '' },
      { phone: '12345' },
      { phone: '5876543210' },
      { phone: '', whatsapp: true },
    ])
      expect(checkAnswers('SECOND', { ...answers, ...change })).toMatchObject({ ok: false });
  });
  it('accepts no fabricated or stale counts and does not include student data', async () => {
    const h = harness();
    const data = await h.send({ action: 'counts' });
    data.updatedAt = new Date().toISOString();
    expect(toAvailability(data, 'closed').years.second).toMatchObject({
      open: false,
      early: { sold: 0, capacity: 10 },
    });
    expect(() =>
      toAvailability({ ...data, updatedAt: '2020-01-01T00:00:00Z' }, 'staging'),
    ).toThrow();
    data.SECOND.EARLY.sold = 11;
    expect(() => toAvailability(data, 'staging')).toThrow();
    expect(JSON.stringify(data)).not.toContain(EMAIL);
  });
});
