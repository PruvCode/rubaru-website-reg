import { createRequire } from 'node:module';
import path from 'node:path';

// PNG decoding is bundled in the pinned Playwright 1.64.0 test tool; never ships to visitors.
const require = createRequire(import.meta.url);
const pw = createRequire(require.resolve('@playwright/test'));
const core = pw.resolve('playwright-core/package.json');
const { PNG } = require(path.join(path.dirname(core), 'lib/utilsBundle.js'));
export function diffRatio(a: Buffer, b: Buffer, threshold = 24, blur = false): number {
  const A = PNG.sync.read(a),
    B = PNG.sync.read(b);
  if (A.width !== B.width || A.height !== B.height) return 1;
  let changed = 0;
  // Direct typed-array comparison avoids millions of temporary arrays per full-screen frame.
  if (!blur) {
    for (let i = 0; i < A.data.length; i += 4) {
      if (
        0.299 * Math.abs(A.data[i] - B.data[i]) +
          0.587 * Math.abs(A.data[i + 1] - B.data[i + 1]) +
          0.114 * Math.abs(A.data[i + 2] - B.data[i + 2]) >
        threshold
      )
        changed++;
    }
    return changed / (A.width * A.height);
  }
  const { width: w, height: h } = A;
  const pixel = (data: Uint8Array, x: number, y: number) => {
    let r = 0,
      g = 0,
      b = 0,
      n = 0;
    for (let dy = blur ? -1 : 0; dy <= (blur ? 1 : 0); dy++)
      for (let dx = blur ? -1 : 0; dx <= (blur ? 1 : 0); dx++) {
        const i =
          (Math.min(h - 1, Math.max(0, y + dy)) * w + Math.min(w - 1, Math.max(0, x + dx))) * 4;
        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
        n++;
      }
    return [r / n, g / n, b / n];
  };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const p = pixel(A.data, x, y),
        q = pixel(B.data, x, y);
      if (
        0.299 * Math.abs(p[0] - q[0]) +
          0.587 * Math.abs(p[1] - q[1]) +
          0.114 * Math.abs(p[2] - q[2]) >
        threshold
      )
        changed++;
    }
  return changed / (w * h);
}

export { PNG };
