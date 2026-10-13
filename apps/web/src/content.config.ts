import { defineCollection } from 'astro:content';
import { EventContent, MediaContent, RealMediaContent } from '@rubaru/contracts';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import * as v from 'valibot';

function bridge<S extends v.GenericSchema>(schema: S) {
  return z.unknown().transform((input, ctx) => {
    const r = v.safeParse(schema, input);
    if (r.success) return r.output;
    for (const issue of r.issues)
      ctx.issues.push({
        code: 'custom',
        message: issue.message,
        input,
        path:
          issue.path
            ?.map((p) => p.key)
            .filter((k): k is string | number => typeof k === 'string' || typeof k === 'number') ||
          [],
      });
    return z.NEVER;
  });
}
export const collections = {
  events: defineCollection({
    loader: glob({
      // One event source for every build: test builds use the real records too.
      pattern: 'events/*.json',
      base: './src/content',
      generateId: ({ entry }) =>
        entry
          .split('/')
          .pop()!
          .replace(/\.json$/, ''),
    }),
    schema: bridge(EventContent),
  }),
  illustratedMedia: defineCollection({
    loader: file(
      process.env.RUBARU_FIXTURES === '1'
        ? 'src/content/legacy-media.json'
        : 'src/content/media.json',
    ),
    schema: bridge(MediaContent),
  }),
  storyMedia: defineCollection({
    loader: file(
      process.env.RUBARU_FIXTURES === '1'
        ? 'src/content/legacy-story-media.json'
        : 'src/content/story-media.json',
    ),
    schema: bridge(MediaContent),
  }),
  media: defineCollection({
    loader: glob({
      pattern:
        process.env.RUBARU_FIXTURES === '1' ? '{media,media-fixtures}/*.json' : 'media/*.json',
      base: './src/content',
    }),
    schema: bridge(
      v.pipe(
        RealMediaContent,
        v.check((m) => !!(m.src || m.url), 'Media requires src or url'),
      ),
    ),
  }),
};
