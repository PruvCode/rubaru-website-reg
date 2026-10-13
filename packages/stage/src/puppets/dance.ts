import { EASES, STAGE, cardPose, lerpPose, lifeOffsets, withP } from '@rubaru/art';
import { $all } from '../dom/refs';
import { puppetFor } from '../render/scene';

export function cardPerformers(root) {
  const list: any[] = [];
  $all(root, '[data-loop]').forEach(function (g) {
    const pe = g.querySelector('[data-pup]'); if (!pe || !puppetFor(pe)) return;
    const d = function (k, def) { const v = g.getAttribute('data-' + k); return v == null ? def : +v; };
    list.push({ g: g, pup: puppetFor(pe), kind: g.getAttribute('data-loop'), A: cardPose(g.getAttribute('data-pa') || 'stand'), B: cardPose(g.getAttribute('data-pb') || 'stand'), i: d('i', 0), x: d('x', 0), y: d('y', 0), s: d('s', 1), f: d('f', 1),
      n: d('n', 3), cx: d('cx', 0), cy: d('cy', 0), rx: d('rx', 0), ry: d('ry', 0), ring: g.parentNode });
  });
  return function (now) {
    const beat = 540;
    list.forEach(function (q) {
      const ph = now / beat + q.i * 0.33, t = ph % 2, e = EASES.inOut(t < 1 ? t : 2 - t), hop = Math.abs(Math.sin(Math.PI * now / beat + q.i));
      let P = lerpPose(q.A, q.B, e, false);
      if (q.kind === 'garba') {
        const ang = now / 5200 * 2 * Math.PI + q.i * 2 * Math.PI / q.n, sn = Math.sin(ang), k = 0.8 + 0.2 * (sn + 1) / 2, fwd = Math.cos(ang + Math.PI / 2) > 0 ? 1 : -1;
        q.depth = sn;
        P = withP(P, { bounce: (P.bounce || 0) - 3 * hop, blink: 0 });
        q.pup.place(q.cx + Math.cos(ang) * q.rx, q.cy + sn * q.ry, q.s * k, fwd, 1);
      } else {
        P = withP(P, { bounce: (P.bounce || 0) - 4 * hop, blink: 0 });
        q.pup.place(q.x, q.y, q.s, q.f, 1);
      }
      q.pup.render(STAGE.ambient ? lifeOffsets(q.pup, P) : P, { noPack: true });
    });
    /* garba: keep the ring sorted back to front */
    const rings: any[] = [];
    list.forEach(function (q) { if (q.kind === 'garba' && rings.indexOf(q.ring) < 0) rings.push(q.ring); });
    rings.forEach(function (rg) { list.filter(function (q) { return q.ring === rg; }).sort(function (a, b) { return a.depth - b.depth; }).forEach(function (q) { rg.appendChild(q.g); }); });
  };
}
