import * as v from 'valibot';
import { Slug } from './api';

const text = (max: number) => v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(max));
export const MediaSubmission = v.strictObject({
  eventSlug: Slug,
  title: text(120),
  alt: text(500),
  credit: v.optional(v.pipe(v.string(), v.trim(), v.maxLength(120)), ''),
  featured: v.optional(v.boolean(), false),
  mime: v.picklist(['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4']),
  bytes: v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(67108864)),
  consentRecorded: v.boolean(),
  consentReference: v.optional(v.pipe(v.string(), v.trim(), v.maxLength(200)), ''),
  ratio: v.optional(
    v.pipe(
      v.string(),
      v.regex(/^\d+\/\d+$/),
      v.check((s) => s.split('/').every((n) => +n > 0), 'Use a positive ratio'),
    ),
    '4/5',
  ),
});
export type MediaSubmission = v.InferOutput<typeof MediaSubmission>;
export const MediaReview = v.strictObject({
  action: v.picklist(['approve', 'reject', 'publish', 'withdraw']),
  version: v.pipe(v.number(), v.integer(), v.minValue(1)),
  reason: v.optional(v.pipe(v.string(), v.trim(), v.maxLength(500)), ''),
});
