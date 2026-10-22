// @vitest-environment node
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

function control() {
  const admin = 'iiitkalyanifreshers@gmail.com';
  let caller = admin;
  const rows: any[][] = [
    ['Timestamp', 'Action', 'Actor', 'Status', 'Deadline', 'Audience', 'Revision'],
    [
      new Date('2026-10-14T00:00:00Z'),
      'INITIALIZED',
      admin,
      'CLOSED',
      '2026-10-23T23:59:00+05:30',
      'STAGING',
      randomUUID(),
    ],
  ];
  const audit: string[] = [];
  const tierRows: any[][] = [];
  const properties: Record<string, string> = {};
  let held = false;
  class Clock extends Date {
    static now() {
      return Date.parse('2026-10-14T01:00:00Z');
    }
  }
  const sheet = {
    getLastRow: () => rows.length,
    getRange: (r: number, _c: number, n: number) => ({
      getValues: () => rows.slice(r - 1, r - 1 + n),
    }),
    appendRow: (row: any[]) => {
      expect(held).toBe(true);
      rows.push(row);
    },
  };
  const context: any = vm.createContext({
    Date: Clock,
    Utilities: { getUuid: randomUUID },
    CFG: { admin },
    checkAdmin: () => {
      if (caller !== admin) throw Error('Unauthorized');
      return caller;
    },
    spreadsheet: () => ({
      getSheetByName: (name: string) => (name === 'TicketAvailability' ? tierSheet : sheet),
    }),
    ensureTab: (_book: unknown, _name: string, headers: string[]) => {
      if (!tierRows.length) tierRows.push(headers);
      return tierSheet;
    },
    props: () => ({
      getProperty: (key: string) => properties[key],
      setProperty: (key: string, value: string) => {
        properties[key] = value;
      },
    }),
    withLock: (fn: () => any) => {
      held = true;
      try {
        return fn();
      } finally {
        held = false;
      }
    },
    SpreadsheetApp: { flush: () => {}, ProtectionType: { SHEET: 'SHEET' } },
    logAction: (action: string) => audit.push(action),
  });
  const protection: any = {
    setDescription: () => protection,
    setWarningOnly: () => {},
    getEditors: () => [],
    canDomainEdit: () => false,
  };
  const tierSheet = {
    getLastRow: () => tierRows.length,
    getRange: (r: number, _c: number, n: number) => ({
      getValues: () => tierRows.slice(r - 1, r - 1 + n),
    }),
    appendRow: (r: any[]) => {
      expect(held).toBe(true);
      tierRows.push(r);
    },
    getProtections: () => [],
    protect: () => protection,
  };
  vm.runInContext(
    fs.readFileSync('integrations/apps-script-intake/RegistrationControl.gs', 'utf8'),
    context,
  );
  return {
    context,
    rows,
    audit,
    tierRows,
    properties,
    caller: (value: string) => {
      caller = value;
    },
  };
}

describe('private administrator registration controls', () => {
  it('reopens through the newly approved deadline once and refuses unauthorized changes', () => {
    for (const status of ['OPEN', 'CLOSED']) {
      const h = control();
      h.rows[1][3] = status;
      h.rows[1][4] = '2026-10-21T23:59:00+05:30';
      h.caller('student@iiitkalyani.ac.in');
      expect(() => h.context.extendRegistrationDeadline()).toThrow(/Unauthorized/);
      h.caller('iiitkalyanifreshers@gmail.com');
      expect(h.context.extendRegistrationDeadline()).toMatchObject({
        status: 'OPEN',
        deadline: '2026-10-23T23:59:00+05:30',
      });
      expect(h.rows.at(-1)?.[1]).toBe('DEADLINE_EXTENDED_AND_OPENED');
      expect(h.audit).toContain('REGISTRATION_DEADLINE_EXTENDED_AND_OPENED');
      h.context.extendRegistrationDeadline();
      expect(h.rows).toHaveLength(3);
    }
    const h = control();
    h.rows[1][4] = '2026-10-19T23:59:00+05:30';
    expect(() => h.context.extendRegistrationDeadline()).toThrow(/Unexpected/);
    expect(h.rows).toHaveLength(2);
    h.rows[1][4] = '2026-10-21T23:59:00+05:30';
    h.context.Date.now = () => Date.parse('2026-10-23T23:59:00+05:30');
    expect(() => h.context.extendRegistrationDeadline()).toThrow(/deadline has passed/);
    expect(h.rows).toHaveLength(2);
  });
  it('audits both Early Bird closures without changing global state or reopening them on global OPEN', () => {
    const h = control();
    h.caller('student@iiitkalyani.ac.in');
    expect(() => h.context.closeEarlyBirdSales()).toThrow(/Unauthorized/);
    h.caller('iiitkalyanifreshers@gmail.com');
    const state = h.context.closeEarlyBirdSales();
    expect(state.status).toBe('CLOSED');
    expect(h.tierRows.slice(1).map((r) => r.slice(1, 6))).toEqual([
      ['EARLY_BIRD_SALES_CLOSED', 'iiitkalyanifreshers@gmail.com', 'FIRST', 'CLOSED', 'OPEN'],
      ['EARLY_BIRD_SALES_CLOSED', 'iiitkalyanifreshers@gmail.com', 'SECOND', 'CLOSED', 'OPEN'],
    ]);
    h.context.closeEarlyBirdSales();
    expect(h.tierRows).toHaveLength(3);
    h.context.setRegistrationControl('OPEN', state.revision);
    expect(h.tierRows.every((r, i) => !i || r[4] === 'CLOSED')).toBe(true);
  });
  it('configures the public audience closed, then uses the same audited buttons without deployment', () => {
    const h = control();
    h.caller('student@iiitkalyani.ac.in');
    expect(() => h.context.configurePublicRegistrationControl()).toThrow(/Unauthorized/);
    h.caller('iiitkalyanifreshers@gmail.com');
    const ready = h.context.configurePublicRegistrationControl();
    expect(ready).toMatchObject({ status: 'CLOSED', audience: 'PUBLIC' });
    expect(h.rows.at(-1)?.[1]).toBe('PUBLIC_CONFIGURED');
    const opened = h.context.setRegistrationControl('OPEN', ready.revision);
    expect(opened).toMatchObject({ status: 'OPEN', audience: 'PUBLIC' });
    expect(h.context.setRegistrationControl('CLOSED', opened.revision).status).toBe('CLOSED');
    h.context.Date.now = () => Date.parse('2026-10-23T23:59:00+05:30');
    expect(() => h.context.configurePublicRegistrationControl()).toThrow(/deadline/);
  });
  it('requires an explicit in-panel confirmation and lets an administrator cancel', () => {
    const h = control();
    let html = '';
    h.context.HtmlService = {
      createHtmlOutput: (value: string) => {
        html = value;
        const output = { setWidth: () => output, setHeight: () => output };
        return output;
      },
    };
    h.context.SpreadsheetApp.getUi = () => ({ showModalDialog: () => {} });
    h.context.showRegistrationControlPanel('');
    const elements: Record<string, any> = {};
    const writes: string[] = [];
    const runner = {
      withSuccessHandler: () => runner,
      withFailureHandler: () => runner,
      getRegistrationControl: () => {},
      setRegistrationControl: (status: string, revision: string) =>
        writes.push(status + ':' + revision),
    };
    const ui = vm.createContext({
      document: { getElementById: (id: string) => (elements[id] ||= { focus: () => {} }) },
      google: { script: { run: runner } },
    });
    vm.runInContext(html.match(/<script>([\s\S]*)<\/script>/)![1], ui);
    ui.render(h.context.getRegistrationControl());
    ui.change('OPEN');
    expect(writes).toEqual([]);
    expect(elements.confirmation.hidden).toBe(false);
    ui.cancelChange();
    ui.saveChange();
    expect(writes).toEqual([]);
    ui.change('CLOSED');
    ui.saveChange();
    expect(writes).toEqual(['CLOSED:' + h.rows[1][6]]);
    expect(elements.confirmation.hidden).toBe(true);
  });
  it('opens and closes with persistent actor, timestamp, revision and append-only history', () => {
    const h = control();
    const initial = h.context.getRegistrationControl();
    const opened = h.context.setRegistrationControl('OPEN', initial.revision);
    expect(opened).toMatchObject({
      status: 'OPEN',
      audience: 'STAGING',
      changedBy: 'iiitkalyanifreshers@gmail.com',
    });
    expect(Number.isFinite(Date.parse(opened.changedAt))).toBe(true);
    const closed = h.context.setRegistrationControl('CLOSED', opened.revision);
    expect(closed.status).toBe('CLOSED');
    expect(h.rows.map((r) => r[1])).toEqual(['Action', 'INITIALIZED', 'OPENED', 'CLOSED']);
  });
  it('refuses unauthorized callers and stale or invalid changes', () => {
    const h = control();
    const initial = h.context.getRegistrationControl();
    expect(() => h.context.setRegistrationControl('OPEN', '')).toThrow(/changed/);
    expect(() => h.context.setRegistrationControl('anything', initial.revision)).toThrow(/Choose/);
    h.context.setRegistrationControl('CLOSED', initial.revision);
    expect(() => h.context.setRegistrationControl('OPEN', initial.revision)).toThrow(/changed/);
    h.caller('student@iiitkalyani.ac.in');
    expect(() => h.context.getRegistrationControl()).toThrow(/Unauthorized/);
    expect(() => h.context.setRegistrationControl('OPEN', initial.revision)).toThrow(
      /Unauthorized/,
    );
  });
  it('refuses reopening at or after the official deadline and audits the refusal', () => {
    const h = control();
    const initial = h.context.getRegistrationControl();
    h.context.Date.now = () => Date.parse('2026-10-23T23:59:00+05:30');
    expect(() => h.context.setRegistrationControl('OPEN', initial.revision)).toThrow(
      /deadline has passed/,
    );
    expect(h.audit).toContain('REGISTRATION_OPEN_REFUSED');
    expect(h.rows).toHaveLength(2);
    expect(h.context.setRegistrationControl('CLOSED', initial.revision).status).toBe('CLOSED');
  });
  it('cannot use the open button to bypass public launch approval', () => {
    const h = control();
    h.rows[1][5] = 'PUBLIC';
    const initial = h.context.getRegistrationControl();
    expect(() => h.context.setRegistrationControl('OPEN', initial.revision)).toThrow(
      /Public launch is blocked/,
    );
  });
});
