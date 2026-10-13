import { clamp, eo, nf, seg } from '@rubaru/art';
import { $all } from '../dom/refs';

export function revealLines(root, sel, p, a, b, stagger) {
  const els = $all(root, sel + ' [data-line]');
  els.forEach(function (el, i) {
    const t = eo(seg(p, a + i * (stagger || 0.06), b + i * (stagger || 0.06)));
    el.style.transform = 'translate3d(0,' + nf((1 - t) * 110) + '%,0)';
  });
}

/* ── the reactive environment ── (pure functions of p, like everything a world draws)
   bushes rustle as someone walks past them; lamps switch on one after another at dusk, in the order the walkers reach them */
export function rustle(root, sel, walkers, shift, p) {
  const bs = root.__bushes || (root.__bushes = $all(root, sel || '[data-bush]').map(function (e) { return { el: e, x: +(e.getAttribute('data-bush') || 0), t: '' }; }));
  bs.forEach(function (b) {
    let sx = b.x - (shift || 0), k = 0;
    walkers.forEach(function (w) { if (w && w.walk) k += Math.exp(-Math.abs(w.x - sx) / 60); });
    const r = k > 0.02 ? 5 * Math.min(1, k) * Math.sin(p * 900 + b.x * 0.05) : 0, t = r ? 'rotate(' + nf(r) + ') skewX(' + nf(r * 0.6) + ')' : '';
    if (t !== b.t) { b.t = t; b.el.setAttribute('transform', t); }
  });
}

export function lampsOn(root, p, t0, span, shift, W) {
  $all(root, '[data-lx]').forEach(function (l) {
    const g = l.querySelector<SVGElement>('[data-glow]'); if (!g) return;
    const sx = clamp((+(l.getAttribute('data-lx') || 0) - (shift || 0)) / W, 0, 1), a = seg(p, t0 + sx * span, t0 + sx * span + 0.014);
    g.style.opacity = String(a >= 1 ? 1 : a <= 0 ? 0 : [0.15, 0.7, 0.25, 0.9, 1][Math.floor(a * 5)]);     /* a stepped flicker as it catches */
  });
}
