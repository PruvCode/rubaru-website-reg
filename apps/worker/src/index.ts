/**
 * MAITRI registration relay: a stateless Worker for the NEW site only. It serves the static site,
 * verifies students' Google sign-in, validates and signs registration requests for Apps Script
 * intake (Script C), and exposes confirmed-pass counts from the same canonical ledger as Script B.
 * It stores nothing: Google Sheets is the only registration store.
 */
import { verifyGoogleIdToken } from './google.ts';
import { checkAnswers, checkEmail, MAITRI, registrationMode, type Year, YEARS } from './rules.ts';

export interface Env {
  ASSETS?: { fetch(request: Request): Promise<Response> };
  /** Public: the Google sign-in OAuth web client ID (same value as the site's googleClientId). */
  GOOGLE_CLIENT_ID?: string;
  /** Public: Script C web app /exec URL. Empty until the organisers deploy Script C. */
  SCRIPT_C_URL?: string;
  /** Secret (wrangler secret): shared HMAC key with Script C. */
  SCRIPT_C_SIGNING_SECRET?: string;
  /** "closed" (default), "staging" or "open". See rules.ts registrationMode. */
  REGISTRATION_MODE?: string;
  /** Staging only: comma-separated test accounts allowed to register. */
  STAGING_TEST_EMAILS?: string;
}

const MAX_BODY = 8192;
const SECURITY = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};
const STATUS: Record<string, number> = {
  INVALID: 400,
  AUTH: 401,
  NOT_ELIGIBLE: 403,
  ALREADY_REGISTERED: 409,
  NUMBER_REGISTERED: 409,
  IDEMPOTENCY_CONFLICT: 409,
  EARLY_SOLD_OUT: 409,
  SOLD_OUT: 409,
  CLOSED: 403,
  RATE_LIMITED: 429,
  UNAVAILABLE: 503,
};
const MESSAGES: Record<string, string> = {
  NUMBER_REGISTERED: 'This registration number is already in use. Contact the organizers to verify ownership.',
  IDEMPOTENCY_CONFLICT: 'This request was already saved with different details. Contact the organizers with your registration ID.',
  ALREADY_REGISTERED:
    'You have already registered for RUBARU: MAITRI. Please contact the organizers if you need to update your details.',
  EARLY_SOLD_OUT: 'Early Bird passes for your year are sold out.',
  SOLD_OUT: 'All passes for your year are allocated.',
  CLOSED: 'Registration is not open right now.',
  DEADLINE: 'Registration for RUBARU: MAITRI closed on 21 October 2026 at 11:59 PM IST.',
  RATE_LIMITED: 'Too many attempts. Please wait a few minutes and try again.',
  UNAVAILABLE: 'Registration could not be saved right now. Your answers are still here; please try again.',
  AUTH: 'Your Google sign-in has expired. Sign in again with your college account.',
};

function reply(body: Record<string, unknown>, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...SECURITY, ...extra },
  });
}
function refuse(code: string, message = MESSAGES[code] || 'Request refused.', extra: Record<string, unknown> = {}) {
  return reply({ ok: false, code, message, ...extra }, STATUS[code] || 400);
}
function log(event: string, fields: Record<string, unknown> = {}) {
  // Codes only: never names, emails, numbers or tokens.
  console.log(JSON.stringify({ event, ...fields }));
}

async function hmacHex(secret: string, message: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message)));
  return Array.from(mac, (b) => b.toString(16).padStart(2, '0')).join('');
}
/**
 * Apps Script doPost cannot read custom request headers, so the signature travels in the body:
 * { v: 1, ts, nonce, payload: "<json>", sig: hex(HMAC-SHA256(secret, "v1.<ts>.<nonce>.<payload>")) }.
 */
export async function signEnvelope(secret: string, payload: object, now = Date.now()) {
  const body = JSON.stringify(payload);
  const nonce = crypto.randomUUID();
  return { v: 1, ts: now, nonce, payload: body, sig: await hmacHex(secret, `v1.${now}.${nonce}.${body}`) };
}

const RESULT_CODES = new Set(['ALREADY_REGISTERED', 'NUMBER_REGISTERED', 'IDEMPOTENCY_CONFLICT', 'NOT_ELIGIBLE', 'INVALID', 'EARLY_SOLD_OUT', 'SOLD_OUT', 'CLOSED', 'RATE_LIMITED', 'UNAVAILABLE']);

function controlledMode(mode: string, control: any) {
  if (!control || control.ok !== true || control.status !== 'OPEN' || control.deadline !== MAITRI.deadline) return 'closed';
  return (mode === 'staging' && control.audience === 'STAGING') || (mode === 'open' && control.audience === 'PUBLIC') ? mode : 'closed';
}

async function intakeRequest(env: Env, payload: object) {
  if (!env.SCRIPT_C_URL || !/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(env.SCRIPT_C_URL) || !env.SCRIPT_C_SIGNING_SECRET || env.SCRIPT_C_SIGNING_SECRET.length < 32) throw new Error('Intake not configured');
  const response = await fetch(env.SCRIPT_C_URL, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(await signEnvelope(env.SCRIPT_C_SIGNING_SECRET, payload)),
    redirect: 'follow', signal: AbortSignal.timeout(25000),
  });
  if (!response.ok) throw new Error('Intake unavailable');
  return await response.json() as any;
}

async function boundedBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return '';
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY) { await reader.cancel(); throw new Error('Request too large'); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

async function register(request: Request, env: Env): Promise<Response> {
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return refuse('INVALID', 'Cross-site request refused.');
  if (!/^application\/json\b/i.test(request.headers.get('Content-Type') || '')) return refuse('INVALID', 'Send JSON.');
  let body: any;
  try {
    body = JSON.parse(await boundedBody(request));
  } catch {
    return refuse('INVALID', 'Invalid request.');
  }
  if (!body || typeof body !== 'object' || body.website) return refuse('INVALID', 'Invalid request.');
  if (Date.now() > Date.parse(MAITRI.deadline)) return refuse('CLOSED', MESSAGES.DEADLINE, { reason: 'DEADLINE' });
  const mode = registrationMode(env.REGISTRATION_MODE, Date.now());
  if (mode === 'closed') return refuse('CLOSED');
  const year = String(body.year || '').toUpperCase() as Year;
  if (!YEARS.includes(year)) return refuse('INVALID', 'Choose First Year or Second Year.');
  if (typeof body.requestId !== 'string' || !/^[A-Za-z0-9-]{16,64}$/.test(body.requestId)) return refuse('INVALID', 'Invalid request.');
  if (!env.GOOGLE_CLIENT_ID) {
    log('misconfigured', { missing: 'GOOGLE_CLIENT_ID' });
    return refuse('UNAVAILABLE');
  }
  let identity;
  try {
    identity = await verifyGoogleIdToken(body.idToken, env.GOOGLE_CLIENT_ID);
  } catch {
    log('google_keys_unavailable');
    return refuse('UNAVAILABLE');
  }
  if (!identity) return refuse('AUTH');
  let policy = 'batch';
  if (mode === 'staging') {
    const allowed = (env.STAGING_TEST_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
    if (!allowed.includes(identity.email)) return refuse('NOT_ELIGIBLE', 'Registration is in a closed test. Your account is not on the test list.');
    policy = 'staging-allowlist';
  }
  const eligible = checkEmail(identity.email, year);
  if (!eligible.ok) return refuse(eligible.code, eligible.message);
  const answers = checkAnswers(year, body.answers || {});
  if (!answers.ok) return refuse(answers.code, answers.message);
  if (!env.SCRIPT_C_URL || !env.SCRIPT_C_SIGNING_SECRET) {
    log('misconfigured', { missing: !env.SCRIPT_C_URL ? 'SCRIPT_C_URL' : 'SCRIPT_C_SIGNING_SECRET' });
    return refuse('UNAVAILABLE');
  }
  const payload = {
    requestId: body.requestId,
    email: identity.email,
    year,
    policy,
    termsVersion: MAITRI.termsVersion,
    privacyAccepted: true,
    consentVersion: MAITRI.whatsappConsentVersion,
    ...answers.value,
  };
  let result: any;
  try {
    result = await intakeRequest(env, payload);
  } catch {
    log('intake_unreachable');
    return refuse('UNAVAILABLE');
  }
  if (result?.ok === true && typeof result.registrationId === 'string' && /^MAI-[A-Z0-9]{12}$/.test(result.registrationId)) {
    log('registered', { status: result.status, replay: !!result.replay });
    const tier = MAITRI.years[year].tiers[answers.value.tier];
    return reply({
      ok: true,
      registrationId: result.registrationId,
      status: result.status === 'NEEDS_REVIEW' ? 'NEEDS_REVIEW' : 'SUBMITTED',
      year: MAITRI.years[year].label,
      ticket: tier.label,
      amount: tier.price,
    });
  }
  const code = typeof result?.code === 'string' && RESULT_CODES.has(result.code) ? result.code : 'UNAVAILABLE';
    log('refused', { code });
  if (code === 'EARLY_SOLD_OUT') return refuse(code, MESSAGES[code], { regularPrice: MAITRI.years[year].tiers.REGULAR.price });
  if (code === 'NOT_ELIGIBLE' || code === 'INVALID') return refuse(code, typeof result.message === 'string' ? result.message.slice(0, 200) : undefined);
  return refuse(code);
}

/* ── Availability: Script B's confirmed-pass counts, aggregate only ─────────────────────────── */

function tierCounts(raw: any, capacity: number) {
  const sold = raw?.sold;
  if (!Number.isInteger(sold) || sold < 0 || sold > capacity || raw.capacity !== capacity) throw new Error('bad tier');
  return { sold, remaining: capacity - sold };
}
/** Script B → the site's availability shape. Throws on anything unexpected. */
export function toAvailability(b: any, mode: string) {
  if (!b || typeof b !== 'object') throw new Error('not an object');
  const open = controlledMode(mode, b.control) !== 'closed';
  const sales = b.control?.sales;
  if (!sales || YEARS.some((y) => typeof sales[y]?.EARLY !== 'boolean' || typeof sales[y]?.REGULAR !== 'boolean')) throw new Error('Invalid tier policy');
  const years: Record<string, unknown> = {};
  for (const year of YEARS) {
    const rule = MAITRI.years[year];
    const early = { price: rule.tiers.EARLY.price, capacity: rule.tiers.EARLY.capacity, ...tierCounts(b[year]?.EARLY, rule.tiers.EARLY.capacity), salesOpen: sales[year].EARLY };
    const regular = { price: rule.tiers.REGULAR.price, capacity: rule.tiers.REGULAR.capacity, ...tierCounts(b[year]?.REGULAR, rule.tiers.REGULAR.capacity), salesOpen: sales[year].REGULAR };
    const earlySoldOut = !early.salesOpen || early.remaining === 0;
    const soldOut = earlySoldOut && (!regular.salesOpen || regular.remaining === 0);
    years[year.toLowerCase()] = { label: rule.label, early, regular, earlySoldOut, soldOut, open: open && !soldOut };
  }
  if (typeof b.updatedAt !== 'string' || !Number.isFinite(Date.parse(b.updatedAt)) || Math.abs(Date.now() - Date.parse(b.updatedAt)) > 60000) throw new Error('stale counts');
  const updatedAt = new Date(b.updatedAt).toISOString();
  return { ok: true, updatedAt, deadline: MAITRI.deadline, registration: open ? 'open' : 'closed', years };
}

async function availability(env: Env): Promise<Response> {
  const now = Date.now();
  try {
    // Script B is HTMLService, not JSON. Read the same canonical ledger through signed Script C.
    const result = await intakeRequest(env, { action: 'counts' });
    if (result.ok !== true) throw new Error('counts refused');
    return reply(toAvailability(result, registrationMode(env.REGISTRATION_MODE, now)));
  } catch {
    log('counts_unavailable');
    // Never stale or invented numbers: the page shows "temporarily unavailable".
    return refuse('UNAVAILABLE', 'Live availability temporarily unavailable.');
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.hostname === 'www.rubaruiiitkalyani.live') {
      url.hostname = 'rubaruiiitkalyani.live';
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 308);
    }
    const { pathname } = url;
    if (pathname === '/api/config' && request.method === 'GET') {
      const mode = registrationMode(env.REGISTRATION_MODE, Date.now());
      const ready = mode !== 'closed' && !!env.GOOGLE_CLIENT_ID && !!env.SCRIPT_C_URL && !!env.SCRIPT_C_SIGNING_SECRET && (mode !== 'staging' || !!env.STAGING_TEST_EMAILS?.trim());
      let current = 'closed';
      if (ready) {
        try { current = controlledMode(mode, await intakeRequest(env, { action: 'control' })); }
        catch { log('registration_control_unavailable'); }
      }
      return reply({ ok: true, mode: current, googleClientId: env.GOOGLE_CLIENT_ID || null });
    }
    if (pathname === '/api/registrations') {
      if (request.method !== 'POST') return refuse('INVALID', 'Use POST.');
      return register(request, env);
    }
    if (pathname === '/api/availability') {
      if (request.method !== 'GET') return refuse('INVALID', 'Use GET.');
      return availability(env);
    }
    if (pathname.startsWith('/api/') && pathname !== '/api/media.json') return refuse('INVALID', 'Not found.');
    return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Not found', { status: 404 });
  },
};
