import { expect, it } from 'vitest';
import { ARTBOARD, FIT_SCRIPT, mobileArtboard } from '../../packages/stage/src/director/shell';

const sizes: [number, number, boolean][] = [
  [320, 640, true],
  [390, 844, true],
  [768, 1024, true],
  [900, 1100, true],
  [901, 1100, false],
  [1024, 768, false],
  [1366, 768, false],
  [1440, 900, false],
];
it.each(sizes)('first paint and mounted artboard agree at %ix%i', (width, height, mobile) => {
  expect(mobileArtboard(width, height)).toBe(mobile);
  const values = new Map<string, string>();
  const document = {
    documentElement: { style: { setProperty: (k: string, v: string) => values.set(k, v) } },
  };
  new Function('innerWidth', 'innerHeight', 'document', 'location', 'addEventListener', FIT_SCRIPT)(
    width,
    height,
    document,
    { hash: '' },
    () => {},
  );
  const board = ARTBOARD[mobile ? 'm' : 'd'];
  const scale = mobile
    ? Math.min(width / board.w, height / board.h)
    : Math.max(width / board.w, height / board.h);
  expect(Number(values.get('--rb-s'))).toBe(scale);
  if (mobile) {
    expect(board.w * scale).toBeLessThanOrEqual(width);
    expect(board.h * scale).toBeLessThanOrEqual(height);
  }
});
