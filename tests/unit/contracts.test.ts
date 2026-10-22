import fs from 'node:fs';
import {
  answersSchema,
  CreateRegistrationRequest,
  displayStatus,
  EventContent,
  Fee,
  fieldSchema,
  IndianMobile,
  isPast,
  RealMediaContent,
  Registration,
} from '@rubaru/contracts';
import * as v from 'valibot';
import { describe, expect, it } from 'vitest';
import freshers from '../../apps/web/src/content/events/freshers-party.json';

describe('content and form contracts', () => {
  it('accepts approved content and all registration variants', () => {
    expect(v.safeParse(EventContent, freshers).success).toBe(true);
    for (const input of [
      { type: 'native', fee: 0, fields: [] },
      { type: 'external', url: 'https://example.com/register' },
      { type: 'none' },
    ])
      expect(v.safeParse(Registration, input).success).toBe(true);
  });
  it.each([99, -1, 1.1, { amount: 99, currency: 'INR' }, { amount: 100, currency: 'USD' }])(
    'rejects invalid fees %j',
    (fee) => expect(v.safeParse(Fee, fee).success).toBe(false),
  );
  it.each(['9876543210', '+91 98765 43210', '09876543210'])(
    'normalizes Indian mobile %s',
    (phone) => expect(v.parse(IndianMobile, phone)).toBe('+919876543210'),
  );
  it('requires consent and validates name and email', () => {
    expect(
      v.safeParse(CreateRegistrationRequest, {
        eventSlug: 'freshers-party',
        name: 'A',
        email: 'invalid',
        phone: '111',
        consent: false,
        answers: {},
      }).success,
    ).toBe(false);
  });
  it('strictly validates event-specific options and unknown answers', () => {
    const fields = [
      { id: 'batch', label: 'Batch', type: 'select' as const, required: true, options: ['A'] },
      { id: 'agree', label: 'Agree', type: 'checkbox' as const, required: true },
    ];
    expect(v.safeParse(answersSchema(fields), { batch: 'B', agree: false }).success).toBe(false);
    expect(
      v.safeParse(answersSchema(fields), { batch: 'A', agree: true, extra: 'injected' }).success,
    ).toBe(false);
    expect(v.safeParse(answersSchema(fields), { batch: 'A', agree: true }).success).toBe(true);
  });
  it('checks numerical bounds and patterns', () => {
    const schema = fieldSchema({
      id: 'year',
      label: 'Year',
      type: 'number',
      required: true,
      min: 1,
      max: 4,
    });
    expect(v.safeParse(schema, '5').success).toBe(false);
    expect(v.safeParse(schema, '2').success).toBe(true);
    expect(
      v.safeParse(fieldSchema({ id: 'code', label: 'Code', type: 'text', pattern: '^AB$' }), 'XY')
        .success,
    ).toBe(false);
  });
});

it('archive metadata remains optional and validates supplied links', () => {
  const base = {
    ...freshers,
    archive: {
      aftermovie: { url: 'https://example.com/clip.mp4' },
      highlights: [{ title: 'Supplied highlight' }],
      recap: 'Supplied recap',
    },
  };
  expect(v.safeParse(EventContent, base).success).toBe(true);
  expect(
    v.safeParse(EventContent, { ...base, archive: { aftermovie: { url: 'javascript:alert(1)' } } })
      .success,
  ).toBe(false);
});
it('real media requires an accessible source, alt text and the matching event directory', () => {
  const item = {
    id: 'photo-one',
    event: 'jamming-session',
    kind: 'photo',
    alt: 'Supplied photo',
    src: 'src/assets/media/jamming-session/photo.jpg',
  };
  expect(v.safeParse(RealMediaContent, item).success).toBe(true);
  for (const bad of [
    { ...item, alt: '' },
    { ...item, src: undefined },
    { ...item, src: 'src/assets/media/esports/photo.jpg' },
    { ...item, src: '../photo.jpg' },
  ])
    expect(v.safeParse(RealMediaContent, bad).success).toBe(false);
});
it('local video accepts MP4 and photo rejects it', () => {
  const item = {
    id: 'video-one',
    event: 'jamming-session',
    kind: 'video',
    alt: 'Supplied video',
    src: 'src/assets/media/jamming-session/clip.mp4',
  };
  expect(v.safeParse(RealMediaContent, item).success).toBe(true);
  expect(v.safeParse(RealMediaContent, { ...item, kind: 'photo' }).success).toBe(false);
});

describe('event status model', () => {
  const read = (slug: string) => ({
    ...JSON.parse(fs.readFileSync('apps/web/src/content/events/' + slug + '.json', 'utf8')),
    slug,
  });
  const maitri = read('freshers-party');
  const deadline = Date.parse(maitri.registration.closesAt);
  it('a TBA teaser is upcoming, never past, and has no invented date', () => {
    for (const slug of ['jamming-session', 'sports-event', 'next']) {
      const e = read(slug);
      expect(isPast(e)).toBe(false);
      expect(displayStatus(e, false)).toBe('soon');
      expect(e.date).not.toMatch(/\d/);
      expect(e.venue).not.toMatch(/auditorium|hall|ground/i);
    }
  });
  it('MAITRI: registration open before the deadline, upcoming (not ended) after it', () => {
    expect(new Date(deadline).toISOString()).toBe('2026-10-23T18:29:00.000Z');
    expect(displayStatus(maitri, true, deadline - 60000)).toBe('open');
    expect(displayStatus(maitri, true, deadline + 60000)).toBe('next');
    expect(displayStatus(maitri, false, deadline - 60000)).toBe('next');
    expect(isPast(maitri)).toBe(false);
    expect(maitri.date).toBe('Sunday, 25 October 2026');
  });
  it('only explicitly ended events are past: IMPERIUM is, Garba Night does not exist', () => {
    expect(isPast(read('imperium'))).toBe(true);
    expect(fs.existsSync('apps/web/src/content/events/garba-night.json')).toBe(false);
  });
});
