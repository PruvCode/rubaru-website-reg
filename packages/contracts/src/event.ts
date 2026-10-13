import * as v from 'valibot';
import { FieldDefSchema } from './fields';
export const EventStatus = v.picklist([
  'soon',
  'next',
  'open',
  'closing',
  'live',
  'ended',
  'memories',
]);
export const EventArt = v.picklist([
  'party',
  'garba',
  'jam',
  'esports',
  'culture',
  'mystery',
  'connect',
  'gang',
  'selfie',
  'sports',
]);
const text = v.pipe(v.string(), v.minLength(1));
const url = v.pipe(
  v.string(),
  v.url(),
  v.check((s) => s.startsWith('https://'), 'Use an HTTPS URL'),
);
export const Fee = v.union([
  v.null(),
  v.literal(0),
  v.object({
    amount: v.pipe(v.number(), v.integer(), v.minValue(100)),
    currency: v.literal('INR'),
  }),
]);
export const Registration = v.variant('type', [
  v.object({
    type: v.literal('native'),
    fee: Fee,
    serverPriced: v.optional(v.boolean()),
    fields: v.array(FieldDefSchema),
    closesAt: v.optional(v.pipe(v.string(), v.isoTimestamp())),
    capacity: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))),
  }),
  v.object({ type: v.literal('external'), url, label: v.optional(text) }),
  /**
   * The site's own First Year / Second Year forms, posted to the organisers' Apps Script web app
   * (integrations/google-apps-script). Null settings keep registration "opening soon".
   */
  v.object({
    type: v.literal('website'),
    closesAt: v.optional(v.pipe(v.string(), v.isoTimestamp())),
    /** Apps Script web app `/exec`: GET = public pass counts, POST = registration requests. */
    endpoint: v.nullable(v.literal('/api')),
    /** Google sign-in (OAuth web client) ID; the script verifies each student's ID token for it. */
    googleClientId: v.nullable(text),
    /** Organiser spreadsheet (requires an authorised Google account). */
    adminUrl: v.optional(v.nullable(url)),
    years: v.pipe(
      v.array(
        v.object({
          year: v.picklist(['first', 'second']),
          label: text,
          numbers: v.tuple([v.number(), v.number()]),
        }),
      ),
      v.minLength(1),
    ),
  }),
  v.object({ type: v.literal('none') }),
]);
export const MediaContent = v.object({
  id: text,
  title: text,
  meta: v.string(),
  kind: EventArt,
  ratio: v.pipe(v.string(), v.regex(/^\d+\/\d+$/)),
  r: v.number(),
  video: v.optional(v.boolean()),
  soon: v.optional(v.boolean()),
  url: v.optional(url),
});
export const EventContent = v.object({
  title: text,
  lines: v.pipe(v.array(text), v.minLength(1), v.maxLength(3)),
  status: EventStatus,
  art: EventArt,
  date: v.string(),
  /** Small label beside the status pill, e.g. "Freshers Party". */
  category: v.optional(text),
  time: v.optional(v.string()),
  venue: v.optional(v.string()),
  deadline: v.optional(v.string()),
  cta: v.optional(text),
  blurb: v.optional(v.string()),
  startsAt: v.optional(v.pipe(v.string(), v.isoTimestamp())),
  endsAt: v.optional(v.pipe(v.string(), v.isoTimestamp())),
  venueMap: v.optional(url),
  activities: v.optional(v.array(text)),
  /** Highlights from the official brochure, shown as an icon grid ("The MAITRI experience"). */
  experiences: v.optional(
    v.array(
      v.object({
        title: text,
        text,
        icon: v.optional(v.picklist(['music', 'dance', 'games', 'buffet', 'mocktails', 'dj'])),
      }),
    ),
  ),
  /** One closing line at the end of the event page. */
  closing: v.optional(text),
  inclusions: v.optional(v.array(text)),
  eligibility: v.optional(text),
  entry: v.optional(v.array(text)),
  rules: v.optional(v.array(text)),
  tickets: v.optional(
    v.array(
      v.object({
        label: text,
        regular: v.pipe(v.number(), v.integer(), v.minValue(100)),
        early: v.optional(v.pipe(v.number(), v.integer(), v.minValue(100))),
        allocation: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))),
        /** Total seats for this category (early + regular). */
        capacity: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))),
      }),
    ),
  ),
  about: v.optional(v.array(text)),
  /** Organiser independence statement, shown wherever the event is presented. */
  disclaimer: v.optional(text),
  dressCode: v.optional(text),
  /** Versioned Terms & Conditions; registration records the accepted version. */
  terms: v.optional(
    v.object({
      version: text,
      title: text,
      sections: v.array(v.object({ heading: text, body: text })),
      footer: v.optional(text),
    }),
  ),
  schedule: v.optional(
    v.array(v.object({ time: text, title: text, note: v.optional(v.string()) })),
  ),
  faq: v.optional(v.array(v.object({ q: text, a: text }))),
  contacts: v.optional(
    v.array(
      v.object({
        role: text,
        value: text,
        href: v.optional(
          v.pipe(
            v.string(),
            v.check((s) => /^(https:\/\/|mailto:|tel:)/.test(s), 'Invalid contact link'),
          ),
        ),
      }),
    ),
  ),
  archive: v.optional(
    v.object({
      aftermovie: v.optional(v.object({ url, poster: v.optional(url) })),
      highlights: v.optional(v.array(v.object({ title: text, note: v.optional(v.string()) }))),
      recap: v.optional(text),
    }),
  ),
  aftermovie: v.optional(url),
  photos: v.optional(v.array(text)),
  lastTime: v.optional(v.array(text)),
  highlights: v.optional(v.array(v.object({ title: text, note: v.optional(v.string()) }))),
  registration: Registration,
  order: v.optional(v.number(), 0),
  unlisted: v.optional(v.boolean(), false),
});
export type EventContent = v.InferOutput<typeof EventContent>;
export type Event = EventContent & { slug: string };
export type MediaContent = v.InferOutput<typeof MediaContent>;
/**
 * Upcoming vs past comes only from the event's explicit status ("ended" or "memories"), never from
 * a missing, TBA or old date: a teaser with no confirmed date stays upcoming.
 */
export function isPast(e: Pick<Event, 'status'>): boolean {
  return e.status === 'ended' || e.status === 'memories';
}
/**
 * Badge/card state. "Registration open" only while registration is released and before it closes;
 * afterwards an upcoming event shows as upcoming ("next"), never as ended.
 */
export function displayStatus(e: Event, released: boolean, now = Date.now()): Event['status'] {
  if (e.status !== 'open' && e.status !== 'closing') return e.status;
  const closes = e.registration.type === 'website' ? e.registration.closesAt : undefined;
  if (!released || (closes && now > Date.parse(closes))) return 'next';
  return e.status;
}
export function registrationHref(e: Event): string | null {
  // This build registers through the site's own forms only; 'native' (online checkout) events get no link.
  return e.registration.type === 'website'
    ? '/events/' + e.slug + '/register/'
    : e.registration.type === 'external'
      ? e.registration.url
      : null;
}

/** Real photographs/videos; illustrative stage tiles use MediaContent separately. */
export const RealMediaContent = v.pipe(
  v.object({
    id: v.pipe(text, v.regex(/^[a-z0-9-]+$/)),
    event: v.pipe(text, v.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)),
    kind: v.picklist(['photo', 'video']),
    src: v.optional(
      v.pipe(
        text,
        v.regex(
          /^src\/assets\/media\/[a-z0-9-]+\/[a-z0-9][a-z0-9._-]*\.(?:jpg|jpeg|png|webp|avif|mp4)$/i,
        ),
      ),
    ),
    url: v.optional(url),
    poster: v.optional(text),
    alt: text,
    caption: v.optional(text),
    credit: v.optional(text),
    ratio: v.optional(
      v.pipe(
        v.string(),
        v.regex(/^\d+\/\d+$/),
        v.check((s) => s.split('/').every((n) => Number(n) > 0), 'Positive ratio required'),
      ),
      '4/5',
    ),
    featured: v.optional(v.boolean(), false),
  }),
  v.check((m) => !!(m.src || m.url), 'Media requires src or url'),
  v.check(
    (m) => !m.src || m.src.startsWith('src/assets/media/' + m.event + '/'),
    'Media source must belong to this event',
  ),
  v.check(
    (m) => !m.src || (m.kind === 'video' ? /\.mp4$/i.test(m.src) : !/\.mp4$/i.test(m.src)),
    'Use raster photos or MP4 video sources',
  ),
);
export type RealMediaContent = v.InferOutput<typeof RealMediaContent>;
