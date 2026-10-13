/**
 * MAITRI registration relay: a stateless Worker for the NEW site only. It serves the static site,
 * verifies students' Google sign-in, validates and signs registration requests for Apps Script
 * intake (Script C), and turns Script B's confirmed-pass counts into public availability.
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
  /** Public: Script B web app /exec URL (read-only counts). */
  SCRIPT_B_URL?: string;
  /** Secret (wrangler secret): shared HMAC key with Script C. */
  SCRIPT_C_SIGNING_SECRET?: string;
  /** "closed" (default), "staging" or "open". See rules.ts registrationMode. */
  REGISTRATION_MODE?: string;
  /** Staging only: comma-separated test accounts allowed to register. */
  STAGING_TEST_EMAILS?: string;
  /** Tests only: Google's key set is fetched from here instead of googleapis.com. */
  GOOGLE_JWKS_URL?: string;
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
  EARLY_SOLD_OUT: 409,
  SOLD_OUT: 409,
  CLOSED: 403,
  RATE_LIMITED: 429,
  UNAVAILABLE: 503,
};
const MESSAGES: Record<string, string> = {
  ALREADY_REGISTERED:
    'You have already registered for RUBARU: MAITRI. Please contact the organizers if you need to update your details.',
  EARLY_SOLD_OUT: 'Early Bird passes for your year are sold out.',
  SOLD_OUT: 'All passes for your year are allocated.',
  CLOSED: 'Registration is not open right now.',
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

const RESULT_CODES = new Set(['ALREADY_REGISTERED', 'NOT_ELIGIBLE', 'INVALID', 'EARLY_SOLD_OUT', 'SOLD_OUT', 'CLOSED', 'RATE_LIMITED', 'UNAVAILABLE']);

async function register(request: Request, env: Env): Promise<Response> {
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return refuse('INVALID', 'Cross-site request refused.');
  if (!/^application\/json\b/i.test(request.headers.get('Content-Type') || '')) return refuse('INVALID', 'Send JSON.');
  const raw = await request.text();
  if (raw.length > MAX_BODY) return refuse('INVALID', 'Request too large.');
  let body: any;
  try {
    body = JSON.parse(raw);
  } catch {
    return refuse('INVALID', 'Invalid request.');
  }
  if (!body || typeof body !== 'object' || body.website) return refuse('INVALID', 'Invalid request.');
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
    identity = await verifyGoogleIdToken(body.idToken, env.GOOGLE_CLIENT_ID, { jwksUrl: env.GOOGLE_JWKS_URL });
  } catch {
    log('google_keys_unavailable');
    return refuse('UNAVAILABLE');
  }
  if (!identity) return refuse('AUTH');
  let policy = 'batch';
  if (mode === 'staging') {
    const allowed = (env.STAGING_TEST_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
    if (allowed.length && !allowed.includes(identity.email)) return refuse('NOT_ELIGIBLE', 'Registration is in a closed test. Your account is not on the test list.');
    if (allowed.length) policy = 'staging-allowlist';
  }
  if (policy === 'batch') {
    const eligible = checkEmail(identity.email, year);
    if (!eligible.ok) return refuse(eligible.code, eligible.message);
  } else if (!identity.email.endsWith('@' + MAITRI.eligibility.domain)) {
    return refuse('NOT_ELIGIBLE', `Sign in with your @${MAITRI.eligibility.domain} Google account.`);
  }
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
    const response = await fetch(env.SCRIPT_C_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(await signEnvelope(env.SCRIPT_C_SIGNING_SECRET, payload)),
      redirect: 'follow',
      signal: AbortSignal.timeout(25000),
    });
    // Apps Script answers 200 even for failures: only an explicit acknowledgement counts.
    result = await response.json();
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
  log('refused', { code, intake: String(result?.code || 'malformed').slice(0, 40) });
  if (code === 'EARLY_SOLD_OUT') return refuse(code, MESSAGES[code], { regularPrice: MAITRI.years[year].tiers.REGULAR.price });
  if (code === 'NOT_ELIGIBLE' || code === 'INVALID') return refuse(code, typeof result.message === 'string' ? result.message.slice(0, 200) : undefined);
  return refuse(code);
}

/* ── Availability: Script B's confirmed-pass counts, aggregate only ─────────────────────────── */

let counts: { at: number; body: string } | null = null;
const COUNT_TTL = 15000;

function tierCounts(raw: any, capacity: number) {
  const sold = raw?.sold;
  if (!Number.isInteger(sold) || sold < 0 || raw.capacity !== capacity) throw new Error('bad tier');
  return { sold: Math.min(sold, capacity), remaining: Math.max(capacity - sold, 0) };
}
/** Script B → the site's availability shape. Throws on anything unexpected. */
export function toAvailability(b: any, mode: string) {
  if (!b || typeof b !== 'object') throw new Error('not an object');
  const open = mode !== 'closed';
  const years: Record<string, unknown> = {};
  for (const year of YEARS) {
    const rule = MAITRI.years[year];
    const early = { price: rule.tiers.EARLY.price, capacity: rule.tiers.EARLY.capacity, ...tierCounts(b[year]?.EARLY, rule.tiers.EARLY.capacity) };
    const regular = { price: rule.tiers.REGULAR.price, capacity: rule.tiers.REGULAR.capacity, ...tierCounts(b[year]?.REGULAR, rule.tiers.REGULAR.capacity) };
    const soldOut = early.remaining === 0 && regular.remaining === 0;
    years[year.toLowerCase()] = { label: rule.label, early, regular, earlySoldOut: early.remaining === 0, soldOut, open: open && !soldOut };
  }
  const updatedAt = typeof b.updatedAt === 'string' && !Number.isNaN(Date.parse(b.updatedAt)) ? new Date(b.updatedAt).toISOString() : new Date().toISOString();
  return { ok: true, updatedAt, deadline: MAITRI.deadline, registration: open ? 'open' : 'closed', years };
}

async function availability(env: Env): Promise<Response> {
  const now = Date.now();
  if (counts && now - counts.at < COUNT_TTL) return new Response(counts.body, { headers: { 'Content-Type': 'application/json; charset=utf-8', ...SECURITY, 'Cache-Control': 'public, max-age=15' } });
  if (!env.SCRIPT_B_URL) return refuse('UNAVAILABLE', 'Live availability temporarily unavailable.');
  try {
    const url = env.SCRIPT_B_URL + (env.SCRIPT_B_URL.includes('?') ? '&' : '?') + 'format=json';
    const response = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(10000) });
    const body = JSON.stringify(toAvailability(await response.json(), registrationMode(env.REGISTRATION_MODE, now)));
    counts = { at: now, body };
    return new Response(body, { headers: { 'Content-Type': 'application/json; charset=utf-8', ...SECURITY, 'Cache-Control': 'public, max-age=15' } });
  } catch {
    log('counts_unavailable');
    // Never stale or invented numbers: the page shows "temporarily unavailable".
    return refuse('UNAVAILABLE', 'Live availability temporarily unavailable.');
  }
}

/** Test hook: forget cached counts. */
export function resetAvailability() {
  counts = null;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/registrations') {
      if (request.method !== 'POST') return refuse('INVALID', 'Use POST.');
      return register(request, env);
    }
    if (pathname === '/api/availability') {
      if (request.method !== 'GET') return refuse('INVALID', 'Use GET.');
      return availability(env);
    }
    if (pathname.startsWith('/api/')) return refuse('INVALID', 'Not found.');
    return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Not found', { status: 404 });
  },
};
