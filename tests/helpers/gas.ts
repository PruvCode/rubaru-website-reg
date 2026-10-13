/**
 * In-memory stand-ins for the Google Apps Script services the MAITRI project uses, so the real
 * .gs files run unchanged in Node. They model behaviour the code depends on (header rows, a
 * leading apostrophe forcing text, formulas, Google's tokeninfo answers), nothing more.
 */
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const DIR = path.resolve('integrations/google-apps-script');
/** Returns a builder method: run the side effect, then return `self` (Apps Script chaining). */
function chain<T>(self: () => T, effect: (...args: any[]) => void) {
  return (...args: any[]) => {
    effect(...args);
    return self();
  };
}
const FILES = ['Config.gs', 'Registrations.gs', 'Admin.gs', 'Setup.gs'];

export class FakeSheet {
  rows: unknown[][] = [];
  formulas: string[] = [];
  protections: any[] = [];
  failNextWrite = false;
  constructor(
    public name: string,
    public formUrl: string | null = null,
  ) {}
  private store(value: unknown) {
    if (typeof value !== 'string') return value;
    if (value.startsWith("'")) return value.slice(1);
    if (value.startsWith('=')) this.formulas.push(value);
    return value;
  }
  private write(row: number, values: unknown[]) {
    if (this.failNextWrite) {
      this.failNextWrite = false;
      throw new Error('Service Spreadsheets timed out');
    }
    this.rows[row] = values.map((v) => this.store(v));
  }
  getName = () => this.name;
  setName = (n: string) => {
    this.name = n;
    return this;
  };
  getFormUrl = () => this.formUrl;
  getLastRow = () => this.rows.length;
  getLastColumn = () => Math.max(0, ...this.rows.map((r) => r.length));
  setFrozenRows = () => this;
  appendRow = (values: unknown[]) => {
    this.write(this.rows.length, values);
    return this;
  };
  getRange = (row: number, col: number, height: number, width: number) => ({
    getValues: () =>
      this.rows
        .slice(row - 1, row - 1 + height)
        .map((r) => Array.from({ length: width }, (_, k) => r[col - 1 + k] ?? '')),
    setValues: (values: unknown[][]) => {
      values.forEach((v, i) => {
        const existing = [...(this.rows[row - 1 + i] || [])];
        v.forEach((x, k) => {
          existing[col - 1 + k] = x;
        });
        this.write(row - 1 + i, existing);
      });
    },
  });
  getProtections = () => this.protections;
  protect = () => {
    const editors = new Set<string>(['owner@example.com']);
    const p = {
      editors,
      description: '',
      setDescription: chain(
        () => p,
        (d: string) => {
          p.description = d;
        },
      ),
      getEditors: () => [...editors],
      removeEditors: chain(
        () => p,
        (list: string[]) => {
          for (const e of list) editors.delete(e);
        },
      ),
      addEditors: chain(
        () => p,
        (list: string[]) => {
          for (const e of list) editors.add(e);
        },
      ),
      canDomainEdit: () => false,
      setDomainEdit: () => p,
    };
    this.protections.push(p);
    return p;
  };
  /** Rows as header-keyed objects, for assertions. */
  records() {
    const [head, ...body] = this.rows as string[][];
    return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
  }
}

export class FakeBook {
  sheets: FakeSheet[] = [];
  getId = () => 'sheet-test';
  getSheets = () => this.sheets;
  getSheetByName = (n: string) => this.sheets.find((s) => s.name === n) || null;
  insertSheet = (n: string) => {
    const s = new FakeSheet(n);
    this.sheets.push(s);
    return s;
  };
  tab(n: string) {
    const s = this.getSheetByName(n);
    if (!s) throw new Error('No tab ' + n);
    return s;
  }
}

export function loadGas(options: { now?: () => Date } = {}) {
  const book = new FakeBook();
  /** Google ID tokens the fake tokeninfo endpoint accepts, with their claims. */
  const tokens = new Map<string, Record<string, unknown>>();
  const props = new Map<string, string>();
  const cache = new Map<string, string>();
  const triggers: { handler: string; source: string }[] = [];
  const ui: string[] = [];
  let user = 'iiitkalyanifreshers@gmail.com';
  let held = 0;
  let maxHeld = 0;
  const RealDate = Date;
  const now = options.now;
  // `new Date()` inside the scripts follows the test clock; host Dates still pass instanceof checks.
  const ClockDate = class extends RealDate {
    constructor(...args: any[]) {
      if (args.length) super(...(args as [any]));
      else super(now ? now().getTime() : RealDate.now());
    }
    static [Symbol.hasInstance](x: unknown) {
      return x instanceof RealDate;
    }
  } as DateConstructor;
  const context: any = {
    console: { log() {}, error() {} },
    Date: ClockDate,
    SpreadsheetApp: {
      openById: () => book,
      getActiveSpreadsheet: () => book,
      flush() {},
      ProtectionType: { SHEET: 'SHEET' },
      getUi: () => ({
        alert: (m: string) => ui.push(m),
        showModalDialog: (_h: unknown, title: string) => ui.push('dialog:' + title),
        createMenu: () => {
          const m: any = { addItem: () => m, addSeparator: () => m, addToUi: () => m };
          return m;
        },
      }),
    },
    LockService: {
      getScriptLock: () => ({
        waitLock() {
          held++;
          maxHeld = Math.max(maxHeld, held);
          if (held > 1) throw new Error('Lock re-entered: a nested waitLock would deadlock');
        },
        releaseLock() {
          held--;
        },
      }),
    },
    Session: { getActiveUser: () => ({ getEmail: () => user }) },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k: string) => props.get(k) ?? null,
        setProperty: (k: string, v: string) => props.set(k, v),
      }),
    },
    CacheService: {
      getScriptCache: () => ({
        get: (k: string) => cache.get(k) ?? null,
        put: (k: string, v: string) => cache.set(k, v),
        remove: (k: string) => cache.delete(k),
      }),
    },
    ContentService: {
      MimeType: { JSON: 'JSON' },
      createTextOutput: (body: string) => ({
        body,
        mime: '',
        setMimeType(m: string) {
          this.mime = m;
          return this;
        },
      }),
    },
    HtmlService: {
      createHtmlOutputFromFile: (f: string) => ({
        file: f,
        setWidth() {
          return this;
        },
        setHeight() {
          return this;
        },
      }),
    },
    Utilities: {
      getUuid: () => randomUUID(),
      formatDate: (d: Date) => d.toISOString().slice(0, 16).replace('T', ' '),
    },
    ScriptApp: {
      getProjectTriggers: () => triggers.map((t) => ({ getHandlerFunction: () => t.handler, t })),
      deleteTrigger: (t: any) => triggers.splice(triggers.indexOf(t.t), 1),
      newTrigger: (handler: string) => {
        const b: any = {
          timeBased: chain(
            () => b,
            () => {
              b.source = 'time';
            },
          ),
          everyMinutes: () => b,
          create: () => triggers.push({ handler, source: b.source }),
        };
        return b;
      },
    },
    UrlFetchApp: {
      fetch: (url: string) => {
        const token = decodeURIComponent(url.split('id_token=')[1] || '');
        const claims = tokens.get(token);
        return {
          getResponseCode: () => (claims ? 200 : 400),
          getContentText: () => JSON.stringify(claims || { error: 'invalid_token' }),
        };
      },
    },
  };
  vm.createContext(context);
  for (const f of FILES)
    vm.runInContext(fs.readFileSync(path.join(DIR, f), 'utf8'), context, { filename: f });
  return {
    gas: context,
    book,
    tokens,
    /** A Google ID token for `email`, valid for this site's client unless overridden. */
    token(email: string, claims: Record<string, unknown> = {}) {
      const t = 'h.' + Buffer.from(email + Math.random()).toString('base64url') + '.s';
      tokens.set(t, {
        iss: 'https://accounts.google.com',
        aud: props.get('GOOGLE_CLIENT_ID'),
        email,
        email_verified: 'true',
        name: 'Test Student',
        exp: String(Math.floor(Date.now() / 1000) + 3600),
        ...claims,
      });
      return t;
    },
    props,
    cache,
    triggers,
    ui,
    lock: () => ({ held, maxHeld }),
    as(email: string) {
      user = email;
    },
  };
}
