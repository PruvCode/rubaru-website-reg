import { act, backWalkAt, clamp, walkAt, walkCycle, withP } from '@rubaru/art';
import { pups } from './puppet';

/* evaluate a track and pose + place the puppet. Secondary motion (backpack, lanyard) follows from the lagged pose.
   o: { lag (p), sMul, dx, dy, ro (solver options) } */
export function perform(root, id, ch, tr, p, o?) {
  o = o || {};
  const pp = pups(root)[id]; if (!pp) return null;
  const A = act(ch, tr, p), Lg = act(ch, tr, p - (o.lag || 0.008));
  let P = A.P, a0 = P.a || [[0, 0], [0, 0]], a1 = Lg.P.a || [[0, 0], [0, 0]];
  const dl = (Lg.P.lean || 0) - (P.lean || 0), da = a1[1][0] - a0[1][0], dx = (A.x - Lg.x) * A.f / Math.max(0.1, A.s), dy = (Lg.P.shrug || 0) - (P.shrug || 0);
  P = withP(P, { packRot: (P.packRot || 0) + clamp(dl * 1.6 - dx * 0.06 + dy * 0.8, -10, 10), lanyard: (P.lanyard || 0) + clamp(dl * 1.4 + da * 0.07 - dx * 0.05, -12, 12) });
  pp.place(A.x + (o.dx || 0), A.y + (o.dy || 0), A.s * (o.sMul || 1), A.f, A.o * (o.oMul == null ? 1 : o.oMul));
  pp.glanceTo = A.glance == null ? null : A.glance; pp.idle = A.idle || null;
  pp.pose(P, o.ro);
  pp.actName = A.act || null;
  return A;
}

export function walkerAt(root, id, ch, x, y, s, f, o, dist, wo) {
  const pp = pups(root)[id]; if (!pp) return;
  pp.place(x, y, s, f, o);
  if (o <= 0) return;
  wo = wo || {};
  const cy = wo.back ? 92 : walkCycle(ch, wo.slump || 0), P = (wo.back ? backWalkAt : walkAt)(ch, (wo.phase || 0) + dist / cy, { slump: wo.slump || 0 });
  if (wo.look != null) P.look = wo.look;
  pp.pose(P, wo.ro);
}
