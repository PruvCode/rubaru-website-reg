import type { ImageMetadata } from 'astro';
// This module is resolved only in fixture builds and development.
export const fixtureImages = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/media/**/test-*.png',
  { eager: true },
);
export const fixtureVideos = import.meta.glob<string>('../assets/media/**/test-*.mp4', {
  eager: true,
  query: '?url',
  import: 'default',
});
