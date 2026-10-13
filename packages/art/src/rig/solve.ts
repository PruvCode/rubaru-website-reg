import { BASE } from '../cast/cast';
import { add, clamp, lerp, limbEnd, rad, rot } from '../core/math';
import { nf } from '../core/svg';
import type { CastMember, HandKind, Pose, Vec2, View } from '../types';

/** Per-call overrides for the solver (cards and static figures). */
export interface RigOptions {
  view?: View;
  slump?: number;
  noPosture?: boolean;
  pack?: string;
  noPack?: boolean;
  bare?: boolean;
  hold?: string | null;
  face?: string;
  packHand?: 'L' | 'R';
  packRot?: number;
}


export function handKind(h: string | undefined): HandKind { return h === 'strap' ? 'strap' : h === 'pocket' ? 'pocket' : h === 'point' ? 'point' : h === 'wave' ? 'wave' : 'open'; }

/* ── the solver: joint positions for a pose (ported from the v2 renderer, plus live params) ──
   P (pose): view, a [[sh, el] far/left, near/right], l [[hip, knee]...], lean, head, hipShift, bounce, slump, hands, face,
     hold, pack, sit, legs, lift, short, behindHead, headTurn, headView
   live extras: look (head yaw, −2…2, relative to the body), twist (shoulder counter-rotation px), foot [l, r] (deg, + toe down),
     liftK [l, r] (back-view lifted leg), ik (legs already solved: skip posture), breath, shrug, packRot, lanyard, sitT, legScale, blink */
export const VIEW_YAW: Record<View, number> = { front: 0, three: 0.5, side: 1, back: 2 };

export function rigSolve(c: CastMember, P: Pose, opts?: RigOptions) {
  opts = opts || {};
  const view = opts.view || P.view || 'front', side = view === 'side', three = view === 'three', fb = !side && !three, back = view === 'back';
  const sitting = !!P.sit && (P.sitT == null || P.sitT >= 1);
  const po = (P.noPosture || opts.noPosture) ? {} : (c.posture || {});
  const B = c.body, Lk = B.leg, T = BASE.torso * B.torso, up = BASE.upper * B.arm, fo = BASE.fore * B.arm;
  const slump = opts.slump != null ? opts.slump : (P.slump || 0);
  const knee = sitting ? 0 : (po.knee || 0), legK = fb && knee ? Math.cos(rad(knee)) : 1;
  const thigh = BASE.thigh * Lk * legK, shin = BASE.shin * Lk * legK;
  const lean = (P.lean || 0) + (sitting ? 0 : side ? (po.lean || 0) : three ? (po.lean || 0) * 0.6 : (po.leanF || 0)) + slump * (side ? 7 : three ? 4 : 0);
  const hipX = (P.hipShift || 0) + (sitting || side ? 0 : (po.hipShift || 0) * (three ? 0.6 : 1));
  const hipW = side ? 1.5 : three ? B.hip * 0.6 : B.hip * 0.62;
  const hL = side ? [-1.5, 0] : three ? [-hipW + 2, 0] : [-hipW, 0], hR = side ? [1.5, 0] : three ? [hipW + 3, 0] : [hipW, 0];
  let l = (P.l || [[-3, 0], [3, 0]]).map(function (x) { return [x[0], x[1]]; }), a = P.a || [[-10, 6], [10, -6]];
  if (!sitting && !P.ik) {
    if (fb) {
      const st = (po.stance || 0) * (1 - slump), kk = 1 - 0.6 * slump;
      l[0][0] = l[0][0] * kk - st; l[1][0] = l[1][0] * kk + st;
      l[0][1] += 5 * slump; l[1][1] -= 5 * slump;
    } else {
      const str = P.walk ? 1 - 0.38 * slump : 1, kn = knee * (three ? 0.7 : 1);
      l = l.map(function (x) { return [x[0] * str + kn, x[1] * str - kn * 1.7]; });
    }
  }
  const lk = P.liftK || [0, 0], ls = P.legScale == null ? 1 : P.legScale;
  /* seated, facing us: thighs point at the camera (foreshortened), shins reach down so both feet stay planted */
  const fsit = !!P.sit && fb && !back && P.legs !== false, fsK = fsit ? lerp(1, 0.36, P.sitT == null ? 1 : clamp(P.sitT, 0, 1)) : 1;
  function leg(h, ang, lift, k) {
    let tl = thigh * (1 - (k || 0) * 0.35) * ls * fsK, sl = shin * (lift ? 0.8 : 1) * (P.short ? 0.85 : 1) * (1 - (k || 0)) * ls;
    const kp = limbEnd(h, ang[0], tl);
    if (fsit && (P.sitT == null || P.sitT >= 1)) { const need = (P.sit || 0) - BASE.ankle - kp[1], ca = Math.cos(rad(ang[0] + ang[1])); sl = clamp(need / Math.max(0.35, ca), 12, shin * 1.1); }
    const e = limbEnd(kp, ang[0] + ang[1], sl); return [h, kp, e];
  }
  let LL = leg([hL[0] + hipX, 0], l[0], P.lift === 'L', lk[0]), LR = leg([hR[0] + hipX, 0], l[1], P.lift === 'R', lk[1]);
  const standY = Math.max(LL[2][1], LR[2][1]) + BASE.ankle;
  const hipH = P.sit ? (P.sitT == null || P.sitT >= 1 ? P.sit : lerp(standY, P.sit, P.sitT)) : standY;
  const hipY = -hipH + (P.bounce || 0);
  const off = function (Pt) { return [Pt[0], Pt[1] + hipY]; };
  LL = LL.map(off); LR = LR.map(off);
  const H0 = [hipX, hipY];
  const tr = function (p) { return add(H0, rot(p, lean)); };
  const kS = 1 - 0.12 * slump + (po.open || 0);
  const lift2 = (P.breath || 0) + (P.shrug || 0);
  const shY = -T + 5 - slump * (fb ? -1.5 : 1.5) - lift2, tw = P.twist || 0;
  const shL = tr(side ? [-1 - tw, shY] : three ? [(-B.sh * 0.72 + 2.5) * kS - tw * 0.6, shY] : [(-B.sh + 1.5) * kS, shY]);
  const shR = tr(side ? [1.5 + tw, shY] : three ? [(B.sh * 0.7 + 2.5) * kS + tw * 0.6, shY] : [(B.sh - 1.5) * kS, shY]);
  const neck = tr([three ? 2.5 : side ? 2 : 0, -T - 2 - (po.neck || 0) + slump * 4.5 - (P.breath || 0) - (P.shrug || 0) * 0.3]);
  const pHead = sitting ? (po.head || 0) * 0.5 : (po.head || 0);
  const headTilt = lean + (P.head || 0) + pHead * (side ? 1 : three ? 0.7 : 0.2) + slump * (side ? 12 : three ? 8 : 0);
  const headOff = (slump * 6 + (po.headFwd || 0)) * (side ? 1 : three ? 0.6 : 0);
  const hands = (P.hands || ['', '']).map(handKind);
  function arm(sh, ang, hd) { const e = limbEnd(sh, ang[0], up); return [sh, e, limbEnd(e, ang[0] + ang[1], fo * (hd === 'strap' ? 0.55 : hd === 'pocket' ? 0.8 : 1))]; }
  const AL = arm(shL, a[0], hands[0]), AR = arm(shR, a[1], hands[1]);
  /* head view from yaw */
  let yaw;
  if (P.look != null) yaw = VIEW_YAW[view] + P.look;
  else { const hv0 = P.headView || view; yaw = VIEW_YAW[hv0] * (P.headTurn ? -1 : 1); if (P.headTurn && hv0 === 'three') yaw = -0.5; }
  while (yaw > 2) yaw -= 4; while (yaw <= -2) yaw += 4;
  let hv: View, resid: number; const ay = Math.abs(yaw);
  if (ay < 0.25) { hv = 'front'; resid = yaw; } else if (ay < 0.75) { hv = 'three'; resid = ay - 0.5; } else if (ay < 1.45) { hv = 'side'; resid = ay - 1; } else { hv = 'back'; resid = 0; }
  const hflip = yaw < 0 && hv !== 'front' && hv !== 'back';
  if (back && hv === 'front') { hv = 'back'; resid = 0; }
  let pack = opts.pack || (opts.noPack ? 'off' : P.pack || 'both');
  if (c.acc.indexOf('backpack') < 0) pack = 'off';
  const hold = opts.bare ? null : (opts.hold || P.hold || null);
  /* contact shadows: foot heights above ground */
  const gL = -(LL[2][1] + BASE.ankle), gR = -(LR[2][1] + BASE.ankle);
  return {
    c: c, view: view, side: side, three: three, fb: fb, back: back, sitting: !!P.sit && (P.sitT == null || P.sitT > 0.6), T: T, lean: lean, H0: H0, kS: kS, slump: slump,
    LL: LL, LR: LR, thigh0: BASE.thigh * Lk, shin0: BASE.shin * Lk, AL: AL, AR: AR, up: up, fo: fo, neck: neck, po: po,
    neckH: (13 + slump * 3 + (po.neck || 0)) / 13, neckRot: headTilt * 0.5,
    headX: neck[0] + headOff, headY: neck[1] - c.head[1] + 3, headTilt: headTilt, hv: hv, hflip: hflip, resid: resid,
    face: opts.face || P.face || 'neutral', down: fb ? slump : 0, blink: P.blink || 0,
    fsit: fsit, hands: hands, bh: P.behindHead || null, showLegs: P.legs !== false && ls > 0.04, pack: pack, packHand: opts.packHand || P.packHand || 'R',
    packRot: (P.packRot || 0) + (opts.packRot || 0), lanyard: P.lanyard || 0, hold: hold, footTilt: P.foot || null, gL: gL, gR: gR
  };
}

/* ── transforms for every group, from a solved pose ── */
export function segXf(p0: Vec2, p1: Vec2, L0: number): string {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.sqrt(dx * dx + dy * dy) || 0.001, ang = Math.atan2(dx, dy) * 180 / Math.PI;
  const k = len / L0;
  return 'translate(' + nf(p0[0]) + ',' + nf(p0[1]) + ') rotate(' + nf(-ang) + ')' + (Math.abs(k - 1) > 0.01 ? ' scale(1,' + (Math.round(k * 1000) / 1000) + ')' : '');
}

export function footXf(S: RigSolution, Lg: Vec2[], i: number): string {
  let e = Lg[2], k = Lg[1], ang = Math.atan2(e[0] - k[0], e[1] - k[1]) * 180 / Math.PI, tilt = S.footTilt ? S.footTilt[i] : Math.max(-35, Math.min(30, -ang * 0.35));
  if (S.fb) tilt = 0;
  return 'translate(' + nf(e[0]) + ',' + nf(e[1] + BASE.ankle - 3) + ')' + (tilt ? ' rotate(' + nf(tilt) + ')' : '');
}

export function rigXf(S: RigSolution): Record<string, string> {
  const X: Record<string, string> = {}, torso = 'translate(' + nf(S.H0[0]) + ',' + nf(S.H0[1]) + ') rotate(' + nf(S.lean) + ')';
  const legs: Array<[string, Vec2[], number]> = [['lL', S.LL, 0], ['lR', S.LR, 1]];
  legs.forEach(function (q) { const Lg = q[1]; X[q[0] + '1'] = segXf(Lg[0], Lg[1], S.thigh0); X[q[0] + '2'] = segXf(Lg[1], Lg[2], S.shin0); X[q[0] + '3'] = footXf(S, Lg, q[2]); });
  [['aL', S.AL], ['aR', S.AR]].forEach(function (q) { const A = q[1]; X[q[0] + '1'] = segXf(A[0], A[1], S.up); X[q[0] + '2'] = segXf(A[1], A[2], S.fo); X[q[0] + '3'] = segXf(A[2], [A[2][0] + (A[2][0] - A[1][0]), A[2][1] + (A[2][1] - A[1][1])], Math.sqrt(Math.pow(A[2][0] - A[1][0], 2) + Math.pow(A[2][1] - A[1][1], 2)) || 1); });
  X.torso = torso + (Math.abs(S.kS - 1) > 0.005 ? ' scale(' + (Math.round(S.kS * 1000) / 1000) + ',1)' : '');
  X.acc = torso;
  X.pack = torso + (S.packRot ? ' rotate(' + nf(S.packRot) + ' 0 ' + nf(-S.T + 6) + ')' : '');
  X.straps = torso;
  X.lany = torso + (S.lanyard ? ' rotate(' + nf(S.lanyard) + ' 0 ' + nf(-S.T) + ')' : '');
  X.neck = 'translate(' + nf(S.neck[0]) + ',' + nf(S.neck[1]) + ') rotate(' + nf(S.neckRot) + ')' + (Math.abs(S.neckH - 1) > 0.01 ? ' translate(0,-7) scale(1,' + (Math.round(S.neckH * 1000) / 1000) + ') translate(0,7)' : '');
  X.head = 'translate(' + nf(S.headX) + ',' + nf(S.headY) + ') rotate(' + nf(S.headTilt) + ') scale(1.05)';
  const hp = S.packHand === 'L' ? S.AL[2] : S.AR[2];
  X.packHand = 'translate(' + nf(hp[0]) + ',' + nf(hp[1]) + ') rotate(' + (S.side ? 6 : -4) + ')';
  return X;
}

export type RigSolution = ReturnType<typeof rigSolve>;

/* ── numeric transforms (the live canvas renderer): the same maths as rigXf, as matrices, no strings ── */

export type Mat2D = [number, number, number, number, number, number];

function setM(out: Mat2D, a: number, b: number, c: number, d: number, e: number, f: number): Mat2D {
  out[0] = a; out[1] = b; out[2] = c; out[3] = d; out[4] = e; out[5] = f;
  return out;
}

/** translate(x, y) · rotate(deg) · scale(sx, sy) */
function trs(out: Mat2D, x: number, y: number, deg: number, sx: number, sy: number): Mat2D {
  const r = deg * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r);
  return setM(out, cs * sx, sn * sx, -sn * sy, cs * sy, x, y);
}

/** out = out · rotate(deg) about (cx, cy) */
function rotAbout(out: Mat2D, deg: number, cx: number, cy: number): Mat2D {
  const r = deg * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r);
  // M · T(c) · R · T(−c)
  const tx = cx - (cs * cx - sn * cy), ty = cy - (sn * cx + cs * cy);
  const a = out[0], b = out[1], c = out[2], d = out[3];
  return setM(out, a * cs + c * sn, b * cs + d * sn, -a * sn + c * cs, -b * sn + d * cs, out[4] + a * tx + c * ty, out[5] + b * tx + d * ty);
}

function segM(out: Mat2D, p0: Vec2, p1: Vec2, L0: number): Mat2D {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.sqrt(dx * dx + dy * dy) || 0.001, ang = Math.atan2(dx, dy) * 180 / Math.PI;
  const k = len / L0;
  return trs(out, p0[0], p0[1], -ang, 1, Math.abs(k - 1) > 0.01 ? k : 1);
}

function footM(out: Mat2D, S: RigSolution, Lg: Vec2[], i: number): Mat2D {
  const e = Lg[2], k = Lg[1], ang = Math.atan2(e[0] - k[0], e[1] - k[1]) * 180 / Math.PI;
  let tilt = S.footTilt ? S.footTilt[i] : Math.max(-35, Math.min(30, -ang * 0.35));
  if (S.fb) tilt = 0;
  return trs(out, e[0], e[1] + BASE.ankle - 3, tilt || 0, 1, 1);
}

const JOINTS = ['lL1', 'lL2', 'lL3', 'lR1', 'lR2', 'lR3', 'aL1', 'aL2', 'aL3', 'aR1', 'aR2', 'aR3', 'torso', 'acc', 'pack', 'straps', 'lany', 'neck', 'head', 'packHand', 'accN'] as const;
export type JointName = (typeof JOINTS)[number];

export function newJointMats(): Record<JointName, Mat2D> {
  const o = {} as Record<JointName, Mat2D>;
  for (const j of JOINTS) o[j] = [1, 0, 0, 1, 0, 0];
  return o;
}

/** Fill `X` with every joint matrix for a solved pose. Equivalent to `rigXf` (and `accN`), without rounding. */
export function rigXfM(S: RigSolution, X: Record<JointName, Mat2D>): Record<JointName, Mat2D> {
  const legs: Array<['lL' | 'lR', Vec2[], number]> = [['lL', S.LL, 0], ['lR', S.LR, 1]];
  for (const [n, Lg, i] of legs) {
    segM(X[(n + '1') as JointName], Lg[0], Lg[1], S.thigh0);
    segM(X[(n + '2') as JointName], Lg[1], Lg[2], S.shin0);
    footM(X[(n + '3') as JointName], S, Lg, i);
  }
  const arms: Array<['aL' | 'aR', Vec2[]]> = [['aL', S.AL], ['aR', S.AR]];
  for (const [n, A] of arms) {
    segM(X[(n + '1') as JointName], A[0], A[1], S.up);
    segM(X[(n + '2') as JointName], A[1], A[2], S.fo);
    const hx = A[2][0] - A[1][0], hy = A[2][1] - A[1][1];
    segM(X[(n + '3') as JointName], A[2], [A[2][0] + hx, A[2][1] + hy], Math.sqrt(hx * hx + hy * hy) || 1);
  }
  const kS = Math.abs(S.kS - 1) > 0.005 ? S.kS : 1;
  trs(X.torso, S.H0[0], S.H0[1], S.lean, kS, 1);
  trs(X.acc, S.H0[0], S.H0[1], S.lean, 1, 1);
  trs(X.straps, S.H0[0], S.H0[1], S.lean, 1, 1);
  trs(X.pack, S.H0[0], S.H0[1], S.lean, 1, 1);
  if (S.packRot) rotAbout(X.pack, S.packRot, 0, -S.T + 6);
  trs(X.lany, S.H0[0], S.H0[1], S.lean, 1, 1);
  if (S.lanyard) rotAbout(X.lany, S.lanyard, 0, -S.T);
  trs(X.neck, S.neck[0], S.neck[1], S.neckRot, 1, 1);
  if (Math.abs(S.neckH - 1) > 0.01) {
    // · translate(0,−7) · scale(1, neckH) · translate(0, 7)
    const n = X.neck, h = S.neckH;
    const ty = -7 + 7 * h;
    setM(n, n[0], n[1], n[2] * h, n[3] * h, n[4] + n[2] * ty, n[5] + n[3] * ty);
  }
  trs(X.head, S.headX, S.headY, S.headTilt, 1.05, 1.05);
  const hp = S.packHand === 'L' ? S.AL[2] : S.AR[2];
  trs(X.packHand, hp[0], hp[1], S.side ? 6 : -4, 1, 1);
  setM(X.accN, 1, 0, 0, 1, S.neck[0], S.neck[1]);
  return X;
}
