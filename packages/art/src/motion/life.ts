import { EASES, cl01 } from '../core/math';
import { STAGE } from './clock';
import { lookOf, withP } from './pose';
import type { LifeSubject, Pose } from '../types';

/* ── LIFE: ambient motion while the world waits ────────────────────────────────────────────
   Separate from the narrative: it reads STAGE.now (its own clock) and never touches p, the stop, layout or content.
   While resting it fades in over 0.8 s; when a transition starts it fades out in 0.25 s, so idles never pop. */
export const LIFE = { settleAt: -1e9, restSince: -1e9, busySince: -1e9, ampAtBusy: 0 };

export function bumpT(t: number, d: number): number { return t <= 0 || t >= d ? 0 : Math.sin(Math.PI * t / d); }

export function lifeAmp(): number {
  const now = STAGE.now;
  if (STAGE.resting) return EASES.soft(cl01((now - LIFE.restSince) / 800));
  return LIFE.ampAtBusy * (1 - EASES.soft(cl01((now - LIFE.busySince) / 250)));
}

/* the director calls these on commit / transition start */
export function lifeRest(now: number): void { STAGE.resting = true; LIFE.restSince = now; LIFE.settleAt = now; }

export function lifeBusy(now: number): void { LIFE.ampAtBusy = STAGE.resting ? lifeAmp() : 0; STAGE.resting = false; LIFE.busySince = now; }

/* offsets for one puppet at STAGE.now: breathing, blinking, weight shift, glances, settle after a stop, character idles */
export function lifeOffsets(pp: LifeSubject, P: Pose): Pose {
  const now = STAGE.now, sd = pp.seed, ch = pp.ch, Q = withP(P, {});
  const bp = ch === 'senior' ? 4300 : ch === 'gamer' ? 3300 : 3700;
  Q.breath = (P.breath || 0) + 0.75 * Math.sin(2 * Math.PI * now / bp + sd * 6.3);
  /* blink: every 2.6–5.4 s, sometimes twice */
  const bi = 2600 + sd * 2800, ph = (now + sd * 9973) % bi, bl = ph < 120 ? 1 - Math.abs(ph - 60) / 60 : (sd > 0.6 && ph > 260 && ph < 380 ? 1 - Math.abs(ph - 320) / 60 : 0);
  if (!pp.mono) Q.blink = Math.max(P.blink || 0, bl);
  const k = P.walk ? 0 : lifeAmp();
  if (k > 0.001) {
    Q.hipShift = (P.hipShift || 0) + k * 1.4 * Math.sin(2 * Math.PI * now / (6800 + sd * 2000) + sd * 4);
    Q.lean = (P.lean || 0) + k * 0.7 * Math.sin(2 * Math.PI * now / (5900 + sd * 1500) + sd * 2);
    /* a glance: toward someone the world named (pp.glanceTo: a look value), or a small look around */
    const gi = 5200 + sd * 3400, gp = (now + sd * 7919) % gi, gb = bumpT(gp, 1600);
    if (gb > 0 && !pp.mono) { const l0 = lookOf(P), tgt = pp.glanceTo != null ? pp.glanceTo : l0 + (sd > 0.5 ? 0.35 : -0.35); Q.look = l0 + (tgt - l0) * k * EASES.soft(Math.min(1, gb * 1.7)); }
    /* settle after a stop: the backpack and lanyard swing and damp; the head nods once */
    const ts = now - LIFE.settleAt;
    if (ts >= 0 && ts < 1800) { const dmp = Math.exp(-ts / 420) * Math.sin(ts / 105 + sd); Q.packRot = (P.packRot || 0) + 6 * dmp; Q.lanyard = (P.lanyard || 0) + 8 * dmp; Q.head = (P.head || 0) + 1.4 * Math.exp(-ts / 260) * Math.sin(ts / 120); }
    /* character idles */
    if (ch === 'fresher' && (P.slump || 0) > 0.5) { const ap = (now + 1800 + sd * 900) % 7400, ab = bumpT(ap, 900) * k; if (ab) { Q.shrug = (P.shrug || 0) + 3 * ab; Q.packRot = (Q.packRot || 0) - 3.5 * ab; } }
    const idl = pp.idle || {};
    if (idl.groove) Q.head = (Q.head || P.head || 0) + k * 2.4 * Math.sin(2 * Math.PI * now / 620);
    if (ch === 'senior') Q.lanyard = (Q.lanyard || P.lanyard || 0) + k * 1.4 * Math.sin(2 * Math.PI * now / 2900);
    if (idl.talk && k > 0.5 && now - LIFE.restSince < idl.talk) { Q.face = Math.floor(now / 150) % 3 === 1 ? 'grin' : 'talk'; }
    if (idl.laugh && k > 0.5 && Math.floor((now + sd * 3000) / 3600) % 3 === 0) { const lp = (now + sd * 3000) % 3600; if (lp < 900) { Q.face = 'laugh'; Q.head = (Q.head || P.head || 0) - 4 * bumpT(lp, 900); Q.lean = (Q.lean || 0) - 2 * bumpT(lp, 900); } }
  }
  return Q;
}
