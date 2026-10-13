import type { RealMediaContent } from '@rubaru/contracts';
import type { ImageMetadata } from 'astro';
import { fixtureImages, fixtureVideos } from './media-fixtures';

const files = import.meta.glob<{ default: ImageMetadata }>(
  ['../assets/media/**/*.{jpg,jpeg,png,webp,avif}', '!../assets/media/**/test-*'],
  { eager: true },
);
const videos = import.meta.glob<string>(
  ['../assets/media/**/*.mp4', '!../assets/media/**/test-*'],
  {
    eager: true,
    query: '?url',
    import: 'default',
  },
);
export function mediaSource(path?: string): ImageMetadata | string | undefined {
  if (!path) return;
  if (path.startsWith('https://')) return path;
  const key = '../' + path.replace(/^src\//, '');
  const result = files[key]?.default || fixtureImages[key]?.default;
  if (!result) throw new Error('Missing media asset: ' + path);
  return result;
}
export function mediaItem(item: RealMediaContent) {
  const src =
    item.kind === 'video' && item.src
      ? videos['../' + item.src.replace(/^src\//, '')] ||
        fixtureVideos['../' + item.src.replace(/^src\//, '')]
      : mediaSource(item.src) || item.url!;
  if (!src) throw new Error('Missing media asset: ' + item.src);
  const poster = mediaSource(item.poster);
  return {
    ...item,
    src: typeof src === 'string' ? src : src.src,
    poster: typeof poster === 'string' ? poster : poster?.src,
  };
}
