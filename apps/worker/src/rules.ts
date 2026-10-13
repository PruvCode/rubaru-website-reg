import config from '../../../config/maitri.json' with { type: 'json' };

export type Year = 'FIRST' | 'SECOND';
export type Tier = 'EARLY' | 'REGULAR';
export const MAITRI = config;
export const YEARS = Object.keys(config.years) as Year[];

/** What the website form sends (apps/web/src/lib/registration.ts). */
export interface FormAnswers {
  name: string;
  number: string;
  branch: string;
  food: string;
  residence: string;
  ticket: string;
  phone: string;
  whatsapp: boolean;
  terms: boolean;
  privacy: boolean;
}
/** The normalised record Script C writes (integrations/apps-script-intake/Code.gs). */
export interface Registration {
  name: string;
  registrationNumber: string;
  branch: string;
  food: 'Vegetarian' | 'Non-Vegetarian';
  residency: 'Hosteller' | 'Day Scholar';
  tier: Tier;
  whatsappConsent: boolean;
  whatsappNumber: string;
}
export type Refusal = { ok: false; code: string; message: string };

const FOOD: Record<string, Registration['food']> = {
  Vegetarian: 'Vegetarian',
  'Non-vegetarian': 'Non-Vegetarian',
};
const RESIDENCE: Record<string, Registration['residency']> = {
  Hostel: 'Hosteller',
  'Day scholar': 'Day Scholar',
};

/** Indian mobile number → +91XXXXXXXXXX, or '' when it is not one. */
export function normalizePhone(raw: unknown): string {
  const digits = String(raw ?? '').replace(/[\s()-]/g, '');
  const match = /^(?:\+?91|0)?([6-9]\d{9})$/.exec(digits);
  return match ? '+91' + match[1] : '';
}
function text(value: unknown, max: number): string {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

/**
 * Batch eligibility from the verified college email. The pattern and batches are provisional until
 * config.eligibility.confirmed is true; the Worker refuses public ("open") registration until then.
 */
export function checkEmail(email: string, year: Year): { ok: true } | Refusal {
  const { domain, localPart } = config.eligibility;
  const at = email.lastIndexOf('@');
  if (at < 1 || email.slice(at + 1) !== domain)
    return { ok: false, code: 'NOT_ELIGIBLE', message: `Sign in with your @${domain} Google account.` };
  const match = new RegExp(localPart).exec(email.slice(0, at));
  const rule = config.years[year];
  if (!match)
    return { ok: false, code: 'NOT_ELIGIBLE', message: 'This college account is not eligible for MAITRI registration.' };
  const [, batch, serial] = match;
  const other = YEARS.find((y) => y !== year && config.years[y].emailBatch === batch);
  if (other)
    return {
      ok: false,
      code: 'NOT_ELIGIBLE',
      message: `Your college account belongs to ${config.years[other].label}. Use the ${config.years[other].label} form.`,
    };
  const serials = rule.emailSerials as [number, number] | null;
  if (batch !== rule.emailBatch || (serials && (Number(serial) < serials[0] || Number(serial) > serials[1])))
    return { ok: false, code: 'NOT_ELIGIBLE', message: `Only ${rule.label} students can use this form.` };
  return { ok: true };
}

/** Server-side form validation; never trusts the browser's checks. */
export function checkAnswers(year: Year, a: Partial<FormAnswers>): { ok: true; value: Registration } | Refusal {
  const rule = config.years[year];
  const [min, max] = rule.registrationNumbers;
  const bad = (message: string): Refusal => ({ ok: false, code: 'INVALID', message });
  const name = text(a.name, 120);
  const number = text(a.number, 8);
  const branch = text(a.branch, 80);
  if (!name) return bad('Enter your full name.');
  if (!/^\d{4}$/.test(number) || +number < min || +number > max)
    return bad(`Enter your ${rule.label} registration number (${min}–${max}).`);
  if (!branch) return bad('Enter your branch or department.');
  const food = Object.hasOwn(FOOD, String(a.food)) ? FOOD[String(a.food)] : undefined;
  const residency = Object.hasOwn(RESIDENCE, String(a.residence)) ? RESIDENCE[String(a.residence)] : undefined;
  if (!food) return bad('Choose a food preference.');
  if (!residency) return bad('Choose hostel or day scholar.');
  const tier = a.ticket === 'early' ? 'EARLY' : a.ticket === 'regular' ? 'REGULAR' : null;
  if (!tier) return bad('Choose a pass.');
  if (a.terms !== true || a.privacy !== true) return bad('Accept the Terms & Conditions and the privacy notice.');
  // WhatsApp number: required for every registration (event coordination).
  // WhatsApp group consent: optional and separate; declining it never drops the number.
  const phone = normalizePhone(a.phone);
  if (!phone) return bad('Please enter a valid 10-digit WhatsApp number.');
  const whatsappConsent = a.whatsapp === true;
  return {
    ok: true,
    value: {
      name,
      registrationNumber: number,
      branch,
      food,
      residency,
      tier,
      whatsappConsent,
      whatsappNumber: phone,
    },
  };
}

export type Mode = 'closed' | 'staging' | 'open';
/**
 * REGISTRATION_MODE: "closed" (default), "staging" (explicit STAGING_TEST_EMAILS only), or "open".
 * "open" is refused until the batch-email rule is confirmed, and everything closes at the deadline.
 */
export function registrationMode(setting: string | undefined, now: number): Mode {
  if (now > Date.parse(config.deadline)) return 'closed';
  if (setting === 'open') return config.eligibility.confirmed && YEARS.every((year) => {
    const range = config.years[year].emailSerials as number[] | null;
    return range?.length === 2 && range.every(Number.isInteger) && range[0] >= 0 && range[1] <= 999 && range[0] <= range[1];
  }) ? 'open' : 'closed';
  return setting === 'staging' ? 'staging' : 'closed';
}
