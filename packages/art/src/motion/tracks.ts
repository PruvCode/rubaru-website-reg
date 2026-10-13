import { EASES, cl01, lerp } from '../core/math';
import { backWalkAt, frontWalkAt, walkAt, walkCycle } from '../rig/walk';
import { lerpPose, lookOf, poseObj, withP } from './pose';
import type { ActorFrame, Pose, Track, TrackKey, View, WalkSpec } from '../types';

/* ── tracks: an actor's performance as keys over p ──────────────────────────────────────
   key: { p, x, y, s, f (facing ±1), o (opacity), pose (name | object), look, face, sl (slump override), pack, hold, glance,
          ease (into this key: inOut · out · in · back · antic · soft · linear), fAt / faceAt / lookAt (switch points),
          walk: true | { dist, ground(p), back, slump, enter, exit, phase, hands } — the segment that STARTS at this key is a walk }
   Keys inherit missing values from the previous key. A walk drives the legs from the distance travelled over the
   ground (screen x plus the ground layer's own movement), so a planted foot never skates. It blends out of the pose
   at its start (walk start) and into the pose at its end (walk stop); `enter` / `exit` skip those blends for walkers
   already in stride when they come on or go off.                                                                    */
export function resolveTrack(tr: Track): TrackKey[] {
  if (tr.__r) return tr.__r;
  const out: TrackKey[] = []; let prev: Partial<TrackKey> = {};
  tr.forEach(function (k) { const r = {} as TrackKey; let n: string; for (n in prev) r[n] = prev[n]; for (n in k) r[n] = k[n]; ['walk', 'ease', 'act', 'fAt', 'faceAt', 'lookAt', 'head'].forEach(function (q) { if (!(q in k)) r[q] = null; }); out.push(r); prev = r; });
  tr.__r = out; return out;
}

export function standFor(view: View | undefined): string { return view === 'side' ? 'stand-side' : view === 'back' ? 'stand-back' : view === 'three' ? 'stand-three' : 'stand'; }

export function walkSeg(ch: string, a: TrackKey, b: TrackKey, p: number, t: number, te: number): Pose {
  const W: WalkSpec = a.walk === true ? {} : a.walk || {}, view = W.back ? 'back' : W.front ? 'front' : 'side';
  const gr = W.ground || function () { return 0; }, sAvg = Math.max(0.05, ((a.s || 1) + (b.s == null ? a.s || 1 : b.s)) / 2);
  /* the walk is eased over the GROUND (so speed is smooth and a foot never slides back); screen x is derived from it */
  const bx = b.x == null ? a.x || 0 : b.x, G = bx - (a.x || 0) + gr(b.p) - gr(a.p), x = (a.x || 0) + G * te - (gr(p) - gr(a.p));
  const D = W.dist != null ? W.dist : Math.abs(G) / sAvg;
  const d = D * te;
  let P0 = poseObj(a.pose || standFor(view)), P1 = poseObj(b.pose || standFor(view));
  if ((P0.view || 'front') !== view) P0 = poseObj(standFor(view));
  if ((P1.view || 'front') !== view) P1 = poseObj(standFor(view));
  const sl = W.slump != null ? W.slump : lerp(P0.slump || 0, P1.slump || 0, D ? d / D : 0);
  const cyc = W.back || W.front ? (W.cycle || 92) : walkCycle(ch, sl), nh = Math.max(1, Math.round(2 * D / cyc)), cy2 = 2 * D / nh;
  const ph = (W.phase == null ? 0.25 : W.phase) + d / cy2;
  const WP: Pose = W.back ? backWalkAt(ch, ph, { slump: sl }) : W.front ? frontWalkAt(ch, ph, { slump: sl }) : walkAt(ch, ph, { slump: sl });
  if (W.pack) WP.pack = W.pack;
  const ramp = Math.min(0.32 * D, 0.5 * cy2) || 1;
  const wIn = W.enter ? 1 : EASES.soft(cl01(d / ramp)), wOut = W.exit ? 1 : EASES.soft(cl01((D - d) / ramp));
  const P = lerpPose(d < D / 2 ? P0 : P1, WP, wIn * wOut, false);
  P.view = view; P.slump = sl; P.walk = wIn * wOut > 0.5;
  if (W.hands) P.hands = W.hands;
  /* looks and faces while walking (noticing someone mid-stride): [[p, value], …] */
  if (W.looks) P.look = curveAt(W.looks, p);
  if (W.faces) { let fc: string | null = null; W.faces.forEach(function (q) { if (p >= q[0]) fc = q[1]; }); if (fc) P.face = fc; }
  if (W.head) P.head = (P.head || 0) + curveAt(W.head, p);
  P.__x = x;
  return P;
}

/* a smooth curve through [[p, v], …] (eased between points, held outside) */
export function curveAt(pts: Array<[number, number]>, p: number): number {
  if (p <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (p < pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], EASES.inOut((p - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])));
  return pts[pts.length - 1][1];
}

export function act(ch: string, tr: Track, p: number): ActorFrame {
  const K = resolveTrack(tr), n = K.length;
  if (p <= K[0].p) return actKey(ch, K[0]);
  if (p >= K[n - 1].p) return actKey(ch, K[n - 1]);
  let i = 0; while (i < n - 2 && p >= K[i + 1].p) i++;
  const a = K[i], b = K[i + 1], t = cl01((p - a.p) / ((b.p - a.p) || 1)), te = (EASES[b.ease || 'inOut'] || EASES.inOut)(t);
  const nv = function (k, d) { return b[k] == null ? (a[k] == null ? d : a[k]) : b[k]; };
  let x = lerp(a.x || 0, nv('x', 0), te), y = lerp(a.y || 0, nv('y', 0), te), s = lerp(a.s || 1, nv('s', 1), te);
  const f = t < (b.fAt == null ? 0.5 : b.fAt) ? (a.f || 1) : (b.f || a.f || 1), o = lerp(a.o == null ? 1 : a.o, nv('o', 1), te);
  const P = a.walk ? walkSeg(ch, a, b, p, t, te) : lerpPose(a.pose || standFor('front'), b.pose || a.pose || standFor('front'), te, b.overlap !== false);
  if (a.walk) x = P.__x;
  const over: Partial<Pose> = {};
  if (a.look != null || b.look != null) { const la = b.lookAt || 0; over.look = lerp(a.look == null ? lookOf(poseObj(a.pose || 'stand')) : a.look, b.look == null ? (a.look || 0) : b.look, EASES.inOut(cl01((t - la) / (1 - la || 1)))); }
  if (a.face != null || b.face != null) over.face = t < (b.faceAt == null ? 0.4 : b.faceAt) ? (a.face || P.face) : (b.face || P.face);
  if (a.sl != null || b.sl != null) over.slump = lerp(a.sl == null ? P.slump || 0 : a.sl, nv('sl', 0), te);
  if (a.pack != null || b.pack != null) over.pack = (t < 0.5 ? a.pack : b.pack) ?? undefined;
  if (a.hold !== undefined || b.hold !== undefined) over.hold = t < 0.5 ? a.hold : b.hold;
  if (a.head != null || b.head != null) over.head = (P.head || 0) + lerp(a.head || 0, b.head || 0, EASES.inOut(t));
  return { x: x, y: y, s: s, f: f, o: o, P: withP(P, over), act: t < 0.5 ? a.act : b.act, glance: t < 0.5 ? a.glance : b.glance, idle: t < 0.5 ? a.idle : b.idle };
}

export function actKey(ch: string, k: TrackKey): ActorFrame {
  const P = poseObj(k.pose || standFor('front')), over: Partial<Pose> = {};
  if (k.look != null) over.look = k.look;
  if (k.face != null) over.face = k.face;
  if (k.sl != null) over.slump = k.sl;
  if (k.pack != null) over.pack = k.pack;
  if (k.hold !== undefined) over.hold = k.hold;
  if (k.head != null) over.head = (P.head || 0) + k.head;
  return { x: k.x || 0, y: k.y || 0, s: k.s || 1, f: k.f || 1, o: k.o == null ? 1 : k.o, P: withP(P, over), act: k.act, glance: k.glance, idle: k.idle };
}
