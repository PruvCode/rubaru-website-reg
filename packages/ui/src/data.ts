/**
 * The content the builders render: events (the live carousel and cards), the archive and the media wall.
 *
 * The site owns this data (Astro content collections, validated at build time) and hands it to the stage with
 * `setContent()` before mounting. The defaults below are safe public teaser content. The
 * parity build supplies isolated legacy reference data. Arrays are replaced in place, so every importer sees the update.
 */

export type EventStatus = 'soon' | 'next' | 'open' | 'closing' | 'live' | 'ended' | 'memories';
export type EventArt = 'party' | 'garba' | 'jam' | 'esports' | 'culture' | 'mystery' | 'connect' | 'gang' | 'selfie' | 'sports';

export interface StageEvent {
  slug: string;
  title: string;
  /** The title broken into display lines. */
  lines: string[];
  status: EventStatus;
  date: string;
  time?: string;
  venue?: string;
  deadline?: string;
  /** Primary call to action label. */
  cta?: string;
  art: EventArt;
  blurb?: string;
  /** Where the card's CTA goes (defaults to the event page). */
  href?: string;
  [extra: string]: unknown;
}

export interface MediaItem {
  title: string;
  meta: string;
  kind: EventArt;
  ratio: string;
  /** Resting rotation in degrees. */
  r: number;
  video?: boolean;
  soon?: boolean;
}

export interface Assets {
  badge: string;
  badgeSm: string;
  badgeFull?: string;
  badgeOriginal?: string;
}

export const ASSETS: Assets = {
  badge: '/_blob/766b6492b77c0f8338148ae787554405',      /* round badge, 640px, transparent corners */
  badgeSm: '/_blob/8b53e302cde81ab14a4b33e7c51b39ff',    /* round badge, 160px */
  badgeFull: '/_blob/23d250fc0053388f630be0960d458f92',  /* round badge, full resolution */
  badgeOriginal: '/_blob/650e19830f75635b69f3139c1d6998e2' /* the official file as supplied */
};

/** Safe defaults. Design-reference content is loaded only by the test fixture build. */
export const EVENTS: StageEvent[] = [{slug: 'coming-soon', title: 'Something’s coming', lines: ['Something’s', 'coming.'], status: 'soon', date: '', cta: 'Discover', art: 'mystery', blurb: "Something's coming. And it's not just another event."}];
export const ARCHIVE: StageEvent[] = [];
export const MEDIA: MediaItem[] = [];
export const STORY_MEDIA: MediaItem[] = [{"title":"The laugh","meta":"Story illustration","kind":"connect","ratio":"4/5","r":0},{"title":"The rhythm","meta":"Story illustration","kind":"party","ratio":"4/5","r":0},{"title":"The circle","meta":"Story illustration","kind":"garba","ratio":"4/5","r":0},{"title":"The gang","meta":"Story illustration","kind":"gang","ratio":"4/5","r":0}];
/** One gallery per event. count > 0 only when approved photos exist for that event. */
export interface Gallery {
  id: string;
  event: string;
  title: string;
  status: string;
  copy: string;
  motif: 'rings' | 'waves' | 'field';
  count?: number;
}
export const GALLERIES: Gallery[] = [];
export const LINKS = {join: '/join/', about: '/about/', history: '/history/', team: '/team/', email: '', instagram: '', whatsapp: ''};
export function setContent(c: {events?: StageEvent[]; archive?: StageEvent[]; media?: MediaItem[]; storyMedia?: MediaItem[]; assets?: Partial<Assets>; links?: Partial<typeof LINKS>; galleries?: Gallery[]}): void {
  if (c.galleries) GALLERIES.splice(0, GALLERIES.length, ...c.galleries);
  if (c.events) EVENTS.splice(0, EVENTS.length, ...c.events);
  if (c.archive) ARCHIVE.splice(0, ARCHIVE.length, ...c.archive);
  if (c.media) MEDIA.splice(0, MEDIA.length, ...c.media);
  if (c.storyMedia) STORY_MEDIA.splice(0, STORY_MEDIA.length, ...c.storyMedia);
  if (c.assets) Object.assign(ASSETS, c.assets);
  if (c.links) Object.assign(LINKS, c.links);
}
