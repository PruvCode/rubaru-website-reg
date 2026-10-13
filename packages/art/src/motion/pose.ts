import { POSES } from '../cast/poses';
import { VIEW_YAW } from '../rig/solve';
import { cl01, lerp } from '../core/math';
import type { Pose, Vec2 } from '../types';

export function poseObj(p?: string | Pose | null): Pose { return typeof p === 'string' ? (POSES[p] || POSES.stand) : (p || POSES.stand); }

export function lookOf(P: Pose): number {
  if (P.look != null) return P.look;
  let hv0 = P.headView || P.view || 'front', yaw = VIEW_YAW[hv0] * (P.headTurn ? -1 : 1);
  if (P.headTurn && hv0 === 'three') yaw = -0.5;
  let d = yaw - VIEW_YAW[P.view || 'front']; while (d > 2) d -= 4; while (d <= -2) d += 4; return d;
}

export function lerpArr(A: Vec2, B: Vec2, t: number): Vec2 { return [lerp(A[0], B[0], t), lerp(A[1], B[1], t)]; }

export function lerpPose(A: string | Pose, B: string | Pose, t: number, ov?: boolean): Pose {
  A = poseObj(A); B = poseObj(B);
  if (t <= 0) return A; if (t >= 1) return B;
  const e = ov === false ? function () { return t; } : function (d, len) { return cl01((t - d) / (len || 1 - d)); };
  const tS = e(0, 0.82), tE = e(0.14, 0.86), tH = e(0.1, 0.9), tL = e(0, 0.86), tG = e(0, 1);
  const aA = A.a || [[-10, 6], [10, -6]], aB = B.a || [[-10, 6], [10, -6]], lA = A.l || [[-3, 0], [3, 0]], lB = B.l || [[-3, 0], [3, 0]];
  const hB = (t < 0.6 ? A : B).hands;
  const P: Pose = {
    view: t < 0.5 ? (A.view || 'front') : (B.view || 'front'),
    a: [[lerp(aA[0][0], aB[0][0], tS), lerp(aA[0][1], aB[0][1], tE)], [lerp(aA[1][0], aB[1][0], tS), lerp(aA[1][1], aB[1][1], tE)]],
    l: [lerpArr(lA[0], lB[0], tG), lerpArr(lA[1], lB[1], tG)],
    lean: lerp(A.lean || 0, B.lean || 0, tL), head: lerp(A.head || 0, B.head || 0, tH), hipShift: lerp(A.hipShift || 0, B.hipShift || 0, tG),
    bounce: lerp(A.bounce || 0, B.bounce || 0, tG), twist: lerp(A.twist || 0, B.twist || 0, tG), shrug: lerp(A.shrug || 0, B.shrug || 0, tG),
    slump: lerp(A.slump || 0, B.slump || 0, tG), look: lerp(lookOf(A), lookOf(B), tH), packRot: lerp(A.packRot || 0, B.packRot || 0, tG), lanyard: lerp(A.lanyard || 0, B.lanyard || 0, tG),
    hands: [hB ? hB[0] : '', hB ? hB[1] : ''],
    face: (t < 0.35 ? A : B).face, hold: (t < 0.5 ? A : B).hold, pack: (t < 0.5 ? A : B).pack, packHand: (t < 0.5 ? A : B).packHand,
    behindHead: (t < 0.5 ? A : B).behindHead, ik: A.ik && B.ik, walk: false, noPosture: (t < 0.5 ? A : B).noPosture
  };
  if (A.foot || B.foot) { const fA = A.foot || [0, 0], fB = B.foot || [0, 0]; P.foot = [lerp(fA[0], fB[0], tG), lerp(fA[1], fB[1], tG)]; }
  if (A.liftK || B.liftK) { const kA = A.liftK || [0, 0], kB = B.liftK || [0, 0]; P.liftK = [lerp(kA[0], kB[0], tG), lerp(kA[1], kB[1], tG)]; }
  /* sitting down / standing up */
  if (A.sit || B.sit) { P.sit = B.sit || A.sit; const sitT = A.sit && B.sit ? 1 : B.sit ? tG : 1 - tG; P.sitT = sitT; if (A.sit && B.sit) P.sit = lerp(A.sit, B.sit, tG); P.legs = (A.legs === false && B.legs === false) ? false : undefined; P.legScale = (B.legs === false ? 1 - tG : 1) * (A.legs === false ? tG : 1); if (sitT >= 1 && (t < 0.5 ? A : B).legs === false) P.legs = false; }
  if (A.headLift || B.headLift) P.shrug = (P.shrug || 0) - lerp(A.headLift || 0, B.headLift || 0, tG);
  return P;
}

/* with a few overrides (look, face, slump …) merged on top */
export function withP(P: Pose, o: Partial<Pose>): Pose { const Q: Pose = {}; let k: string; for (k in P) Q[k] = P[k]; for (k in o) if (o[k] !== undefined) Q[k] = o[k]; return Q; }

export function mirrorPose(P0: string | Pose): Pose {
  const P = poseObj(P0); const Q = withP(P, {}), a = P.a || [[-10, 6], [10, -6]], l = P.l || [[-3, 0], [3, 0]];
  Q.a = [[-a[1][0], -a[1][1]], [-a[0][0], -a[0][1]]]; Q.l = [[-l[1][0], -l[1][1]], [-l[0][0], -l[0][1]]];
  if (P.hands) Q.hands = [P.hands[1], P.hands[0]];
  return Q;
}

export function cardPose(name: string): Pose { const mi = name.indexOf('|mirror') > 0; return mi ? mirrorPose(name.split('|')[0]) : poseObj(name); }
