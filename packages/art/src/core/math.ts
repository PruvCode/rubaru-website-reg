
export function rad(a) { return a * Math.PI / 180; }

/* rotate a local point (x,y) by deg (clockwise on screen) */
export function rot(p, deg) {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
}

export function add(a, b) { return [a[0] + b[0], a[1] + b[1]]; }

/* 0deg points straight down; +deg swings toward +x */
export function limbEnd(j, deg, len) { return [j[0] + Math.sin(rad(deg)) * len, j[1] + Math.cos(rad(deg)) * len]; }

/* ── pixel accents (the brand file's "pixelated vector accent") ──────────────────
   Small squares of 8 / 12 / 16 / 24px, snapped to a 4px grid, never more than 5–10% of a frame.
   Uses: canopy edges breaking up, fragments on a halo rim, trails behind motion, blocky scene dissolves, card hover accents. */
export function rng(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ── 05 stage: helpers shared by the four worlds ─────────────────────────────────────
   A world = { name, theme, len (relative length, used for docs), w, h (artboard), html, update(root, p) }.
   update(root, p) is a pure function of p (0…1): the same p always draws the same frame. The director
   (08-director.js) never ties p to scroll position. It plays p between stable stops over TIME, after one
   gesture. The homepage is FOUR worlds on ONE stage (Gate → Quad → Fest ground → Steps); the last frame of
   each world matches the first frame of the next, so nothing ever cuts.
   Layers follow the depth tokens: sky → world → crowd → type → hero → fg → ui → top.
   Every motion is translate / scale / rotate / opacity / clip; characters change pose by swapping frames. */
export function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

export function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }

export function lerp(a, b, t) { return a + (b - a) * t; }

export function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

export function eo(t) { return 1 - Math.pow(1 - t, 3); }

/* quantise for the deliberately stepped pixel motion */
export function stepQ(t, n) { return Math.floor(clamp(t, 0, 1) * n) / n; }

/* a pulse 0→1→0 inside [a, b] */
export function bump(p, a, b) { const t = seg(p, a, b); return t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI); }

export function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; }

/* ── pose interpolation with overlap: the shoulder leads, the forearm follows, the head follows the body ── */
export const EASES = {
  linear: function (t) { return t; },
  inOut: function (t) { return (1 - Math.cos(Math.PI * t)) / 2; },
  out: function (t) { return 1 - Math.pow(1 - t, 3); },
  in: function (t) { return t * t * t; },
  back: function (t) { const k = 1.4; t = t - 1; return 1 + (k + 1) * t * t * t + k * t * t; },            /* settle with a small overshoot */
  antic: function (t) { const k = 0.9; return t * t * ((k + 1) * t - k); },                               /* a small move back before the action */
  soft: function (t) { return t * t * (3 - 2 * t); },
  cruise: function (t) { return cruiseE(t, 0.22, 0.28); },                                            /* walks: speed up, keep pace, slow to a stop */
  cruiseOut: function (t) { return cruiseE(t, 0, 0.3); },                                             /* enters already in stride, slows to a stop */
  cruiseIn: function (t) { return cruiseE(t, 0.22, 0); }                                              /* starts from a stand, leaves in stride */
};

/* constant speed with linear ramps: accelerate over the first `a`, decelerate over the last `b` */
export function cruiseE(t, a, b) {
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  let k = 1 / (1 - a / 2 - b / 2), x;
  if (t < a) x = t * t / (2 * a); else if (t <= 1 - b) x = a / 2 + (t - a); else { const u = t - (1 - b); x = a / 2 + (1 - b - a) + u - u * u / (2 * b); }
  return x * k;
}

export function cl01(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
