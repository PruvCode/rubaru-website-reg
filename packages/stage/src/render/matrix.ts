/**
 * 2D affine matrices as plain tuples [a, b, c, d, e, f] (the canvas / SVG convention):
 *   x' = a·x + c·y + e
 *   y' = b·x + d·y + f
 * Kept allocation-light: the hot paths write into an existing tuple.
 */
export type Mat = [number, number, number, number, number, number];

export const IDENTITY: Readonly<Mat> = [1, 0, 0, 1, 0, 0];

export function mat(): Mat {
  return [1, 0, 0, 1, 0, 0];
}

export function copy(out: Mat, m: Readonly<Mat>): Mat {
  out[0] = m[0]; out[1] = m[1]; out[2] = m[2]; out[3] = m[3]; out[4] = m[4]; out[5] = m[5];
  return out;
}

/** out = A · B (apply B first, then A). `out` may alias A or B. */
export function mul(out: Mat, A: Readonly<Mat>, B: Readonly<Mat>): Mat {
  const a = A[0] * B[0] + A[2] * B[1], b = A[1] * B[0] + A[3] * B[1];
  const c = A[0] * B[2] + A[2] * B[3], d = A[1] * B[2] + A[3] * B[3];
  const e = A[0] * B[4] + A[2] * B[5] + A[4], f = A[1] * B[4] + A[3] * B[5] + A[5];
  out[0] = a; out[1] = b; out[2] = c; out[3] = d; out[4] = e; out[5] = f;
  return out;
}

export function translate(out: Mat, x: number, y: number): Mat {
  out[4] += out[0] * x + out[2] * y;
  out[5] += out[1] * x + out[3] * y;
  return out;
}

export function scale(out: Mat, sx: number, sy: number = sx): Mat {
  out[0] *= sx; out[1] *= sx; out[2] *= sy; out[3] *= sy;
  return out;
}

/** Rotate by `deg` degrees (SVG `rotate(deg)`: positive is clockwise on screen). */
export function rotate(out: Mat, deg: number): Mat {
  const r = (deg * Math.PI) / 180, cs = Math.cos(r), sn = Math.sin(r);
  const a = out[0] * cs + out[2] * sn, b = out[1] * cs + out[3] * sn;
  const c = -out[0] * sn + out[2] * cs, d = -out[1] * sn + out[3] * cs;
  out[0] = a; out[1] = b; out[2] = c; out[3] = d;
  return out;
}

export function isIdentity(m: Readonly<Mat>): boolean {
  return m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1 && m[4] === 0 && m[5] === 0;
}

const NUM = /[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;
const FN = /(matrix|translate3d|translateX|translateY|translate|scale3d|scaleX|scaleY|scale|rotateZ|rotate|skewX|skewY)\s*\(([^)]*)\)/g;

/**
 * Parse an SVG `transform` attribute (or a CSS transform made of the same functions, units in px / deg)
 * into `out`, which is reset first. Returns null for an empty transform or `none`.
 */
export function parseTransform(s: string | null | undefined, out: Mat = mat()): Mat | null {
  if (!s || s === 'none') return null;
  out[0] = 1; out[1] = 0; out[2] = 0; out[3] = 1; out[4] = 0; out[5] = 0;
  let any = false;
  FN.lastIndex = 0;
  for (let m = FN.exec(s); m; m = FN.exec(s)) {
    const v = (m[2].match(NUM) || []).map(Number);
    any = true;
    switch (m[1]) {
      case 'translate':
      case 'translate3d': translate(out, v[0] || 0, v[1] || 0); break;
      case 'scale':
      case 'scale3d': scale(out, v[0] ?? 1, v.length > 1 ? v[1] : (v[0] ?? 1)); break;
      case 'translateX': translate(out, v[0] || 0, 0); break;
      case 'translateY': translate(out, 0, v[0] || 0); break;
      case 'scaleX': scale(out, v[0] ?? 1, 1); break;
      case 'scaleY': scale(out, 1, v[0] ?? 1); break;
      case 'rotateZ':
      case 'rotate':
        if (v.length >= 3) { translate(out, v[1], v[2]); rotate(out, v[0]); translate(out, -v[1], -v[2]); } else rotate(out, v[0] || 0);
        break;
      case 'matrix': mul(out, out, [v[0], v[1], v[2], v[3], v[4], v[5]]); break;
      case 'skewX': mul(out, out, [1, 0, Math.tan((v[0] * Math.PI) / 180), 1, 0, 0]); break;
      case 'skewY': mul(out, out, [1, Math.tan((v[0] * Math.PI) / 180), 0, 1, 0, 0]); break;
    }
  }
  return any ? out : null;
}
