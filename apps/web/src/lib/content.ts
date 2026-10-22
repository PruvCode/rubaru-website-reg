import { getCollection } from 'astro:content';
import type { Event, MediaContent } from '@rubaru/contracts';
import { displayStatus, isPast, registrationHref } from '@rubaru/contracts';
import { type Gallery, setContent } from '@rubaru/ui';
import site from '../../../../config/site.json';
import galleryList from '../content/galleries.json';
export const assets = {
  badge: '/brand/rubaru-badge-round-640.png',
  badgeSm: '/brand/rubaru-badge-round-160.png',
  badgeFull: '/brand/rubaru-badge-round.png',
  badgeOriginal: '/brand/rubaru-badge.png',
};
export const brandContent = {
  assets,
  links: {
    join: '/join/',
    email: site.contacts.email || '',
    instagram: site.contacts.instagram || '',
    whatsapp: site.contacts.whatsapp || '',
  },
};
/** Registration is released once the Apps Script endpoint and Google sign-in are configured. */
export function registrationReleased(e: Event) {
  return (
    e.registration.type === 'website' &&
    !!e.registration.endpoint &&
    !!e.registration.googleClientId
  );
}
/** Public badge state: never "Registration open" before the backend exists. */
export function publicStatus(e: Event): Event['status'] {
  return displayStatus(e, registrationReleased(e));
}
/** Test builds point the endpoint at a local stand-in and use the test sign-in (tests/e2e/registration.spec.ts). */
function withFixtureBackend(e: Event): Event {
  if (process.env.RUBARU_FIXTURES !== '1' || e.registration.type !== 'website') return e;
  return {
    ...e,
    registration: {
      ...e.registration,
      endpoint: '/api',
      googleClientId: e.registration.googleClientId || 'test-client',
    },
  };
}
export async function siteContent() {
  const entries = await getCollection('events');
  const all: Event[] = entries
    .map((e) => withFixtureBackend({ ...e.data, slug: e.id }))
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  const media: MediaContent[] = (await getCollection('illustratedMedia')).map((e) => e.data);
  const realMedia = (await getCollection('media')).map((e) => e.data);
  // One gallery per event; a gallery shows photos only once approved media for that event exists.
  const galleries: Gallery[] = galleryList.map((g) => ({
    ...(g as Gallery),
    count: realMedia.filter((m) => m.event === g.event).length,
  }));
  for (const item of realMedia)
    if (!all.some((e) => e.slug === item.event))
      throw new Error('Unknown media event: ' + item.event);
  const events = all.filter((e) => !e.unlisted && !isPast(e));
  const archive = all.filter((e) => !e.unlisted && isPast(e));
  const content = {
    galleries,
    links: {
      join: '/join/',
      email: site.contacts.email || '',
      instagram: site.contacts.instagram || '',
      whatsapp: site.contacts.whatsapp || '',
    },
    events: events.map((e) => ({
      ...e,
      status: publicStatus(e),
      ...(publicStatus(e) !== e.status ? { cta: 'View details' } : {}),
      href: ['open', 'closing'].includes(publicStatus(e))
        ? registrationHref(e) || '/events/' + e.slug + '/'
        : '/events/' + e.slug + '/',
    })),
    archive,
    media,
    assets,
  };
  setContent(content);
  return { all, realMedia, ...content };
}
export { jsonScript } from './json';
