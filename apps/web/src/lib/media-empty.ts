import type { ImageMetadata } from 'astro';
// Production has no imports of test assets, even when its real-media collection is empty.
export const fixtureImages: Record<string, { default: ImageMetadata }> = {};
export const fixtureVideos: Record<string, string> = {};
