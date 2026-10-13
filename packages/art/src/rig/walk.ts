import { BASE, CAST, WALK } from '../cast/cast';
import { lerp, limbEnd, rad } from '../core/math';
import type { Hand, Limb, Pose } from '../types';

/* ── locomotion: procedural walks with planted feet ─────────────────────────────────
   walkAt(char, phase, o) → a side-view pose at phase 0…1 of one stride cycle (two steps).
   The planted foot moves back at exactly the body's speed: drive phase from distance travelled
   (phase = d / walkCycle(char)) and the feet never skate. Each character has its own stride, cadence,
   bounce, arm swing, lean and hands (WALK2). The fresher's walk opens up as slump falls.             */
export const WALK_BETA = 0.6;

export function walkGeom(ch, sl) {
  const c = CAST[ch] || CAST.stranger, w = WALK[ch] || WALK.fresher, Lk = c.body.leg, th = BASE.thigh * Lk, sh = BASE.shin * Lk, L = th + sh;
  const deg = w.stride * (ch === 'fresher' ? 1 - 0.38 * (sl || 0) : 1), a = L * Math.sin(rad(deg)) * 0.95;
  return { c: c, w: w, th: th, sh: sh, L: L, a: a };
}

/* distance covered by one full cycle (two steps) */
export function walkCycle(ch, sl) { const g = walkGeom(ch, sl); return 2 * g.a / WALK_BETA; }

export function ik2(th: number, sh: number, x: number, y: number): Limb {
  let d = Math.sqrt(x * x + y * y), mx = (th + sh) * 0.998; if (d > mx) { x *= mx / d; y *= mx / d; d = mx; }
  const ad = Math.atan2(x, y) * 180 / Math.PI, al = Math.acos(Math.max(-1, Math.min(1, (th * th + d * d - sh * sh) / (2 * th * d)))) * 180 / Math.PI;
  const ta = ad + al, k = limbEnd([0, 0], ta, th), sa = Math.atan2(x - k[0], y - k[1]) * 180 / Math.PI;
  return [ta, sa - ta];
}

export function walkAt(ch: string, phase: number, o?: { slump?: number; face?: string; look?: number }): Pose {
  o = o || {};
  const sl = o.slump || 0, g = walkGeom(ch, sl), w = g.w, a = g.a, L = g.L, ph = phase - Math.floor(phase);
  const lift = L * (ch === 'dancer' ? 0.11 : ch === 'gamer' ? 0.1 : 0.13) * (1 - 0.35 * sl);
  const foot = function (u) {
    u = u - Math.floor(u);
    if (u < WALK_BETA) { const t = u / WALK_BETA; return { x: a - 2 * a * t, y: 0, ang: lerp(-14, t > 0.75 ? 28 : 6, t > 0.75 ? (t - 0.75) / 0.25 : t / 0.75 * 0.4) }; }
    const s = (u - WALK_BETA) / (1 - WALK_BETA), e = s * s * (3 - 2 * s);
    return { x: -a + 2 * a * e, y: -lift * Math.sin(Math.PI * Math.min(1, s * 1.1)), ang: lerp(w.toe ? 40 : 30, -14, e) };
  };
  const hHigh = L * 0.975, hLow = Math.sqrt(Math.pow(L * 0.99, 2) - a * a), bob = Math.min(hHigh - hLow, L * 0.08) * Math.max(0.5, (w.bounce || 3) / 3);
  const hh = hHigh - bob * (0.5 + 0.5 * Math.cos(4 * Math.PI * ph));
  const fN = foot(ph), fF = foot(ph + 0.5);
  const lN = ik2(g.th, g.sh, fN.x, hh + fN.y), lF = ik2(g.th, g.sh, fF.x, hh + fF.y);
  const ar = w.arm * (ch === 'fresher' ? 1 - 0.5 * sl : 1), e = w.elbow, lag = 0.05;
  const sw = Math.cos(2 * Math.PI * (ph - lag)), nearSh = -ar * sw, farSh = ar * sw;
  let A: [Limb, Limb] = [[farSh, e + Math.max(0, farSh) * 0.45], [nearSh, e + Math.max(0, nearSh) * 0.45]];
  let hands: [Hand, Hand] = (w.hands || ['', '']).slice() as [Hand, Hand];
  if (ch === 'senior') A[1] = [-20, 18];
  if (ch === 'fresher' && sl >= 0.55) { A = [[2, 160], [-2, 158]]; hands = ['strap', 'strap']; }
  else if (ch === 'fresher' && sl >= 0.3) { A[0] = [2, 160]; hands = ['strap', hands[1]]; }
  if (w.fixedArms) A = w.fixedArms.map(function (x) { return [x[0], x[1]]; });
  const osc = Math.cos(4 * Math.PI * ph);
  const P: Pose = {
    view: 'side', ik: true, walk: true, lean: (w.lean || 0) + 1.2 * osc, a: A, l: [lF, lN], foot: [fF.ang, fN.ang], hands: hands, hold: w.hold,
    twist: 2.4 * Math.cos(2 * Math.PI * ph), head: -1.0 * osc + (w.headBob ? (Math.cos(4 * Math.PI * ph) * w.headBob * 0.6) : 0),
    packRot: 3.2 * Math.sin(4 * Math.PI * ph - 0.9), lanyard: 3 * Math.sin(4 * Math.PI * ph - 1.1),
    face: o.face || (ch === 'fresher' && sl > 0.5 ? 'unsure' : 'easy'), slump: sl || 0
  };
  if (o.look != null) P.look = o.look;
  return P;
}

/* walking away from the camera (back view): the lifted leg foreshortens, hips sway over the planted foot */
export function backWalkAt(ch: string, phase: number, o?: { slump?: number; face?: string }): Pose {
  o = o || {};
  const ph = phase - Math.floor(phase), s1 = Math.sin(2 * Math.PI * ph), c1 = Math.cos(2 * Math.PI * ph);
  const kL = Math.max(0, Math.sin(2 * Math.PI * ph)) * 0.24, kR = Math.max(0, -Math.sin(2 * Math.PI * ph)) * 0.24, sw = (WALK[ch] || WALK.fresher).arm * 0.3;
  const sl = o.slump || 0, strap = ch === 'fresher' && sl >= 0.55;
  return {
    view: 'back', ik: true, l: [[-3, 0], [3, 0]], liftK: [kL, kR], hipShift: 2.6 * s1, lean: 1.6 * s1, bounce: -1.4 * Math.abs(c1),
    a: strap ? [[-5, 163], [5, -163]] : [[-8 - sw * s1, 6], [8 - sw * s1, -6]], hands: strap ? ['strap', 'strap'] : ['', ''],
    packRot: 2.6 * Math.sin(2 * Math.PI * ph - 0.8), slump: sl
  };
}

/* walking toward the camera (front view): the same foreshortened step, arms swinging forward and back */
export function frontWalkAt(ch: string, phase: number, o?: { slump?: number; face?: string }): Pose {
  o = o || {};
  const P = backWalkAt(ch, phase, o), ph = phase - Math.floor(phase), s1 = Math.sin(2 * Math.PI * ph), sw = (WALK[ch] || WALK.fresher).arm * 0.35;
  P.view = 'front'; P.face = o.face || 'easy';
  if (!(ch === 'fresher' && (o.slump || 0) >= 0.55)) P.a = [[-9 + sw * s1, 8 + Math.max(0, sw * s1) * 0.4], [9 + sw * s1, -8 + Math.min(0, sw * s1) * 0.4]];
  if (ch === 'senior' && P.a) { P.a[1] = [12, -4]; P.hands = ['', 'pocket']; }
  if (WALK[ch] && WALK[ch].fixedArms) { P.a = [[-12, 128], [12, -128]]; P.hold = WALK[ch].hold; }
  return P;
}

/* the four drawn phases of a walk (cards, flip-books): contact · down · passing · contact (other foot) */
export function walkPose(ch, k, o?) { return walkAt(ch, [0.0, 0.12, 0.27, 0.5][((k % 4) + 4) % 4], o); }
