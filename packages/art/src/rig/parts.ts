import { BASE, FACE0, accBehind, accNeck, accOver, face2, guitarShape, head2, held2, torso2 } from '../cast/cast';
import { CFG, col } from '../core/color';
import { ST, circ, ell, grp, nf, path, pline, rect, star4 } from '../core/svg';

/* ── 02 rig (v3): the articulated character system ───────────────────────────────────
   Every character is a hierarchy of SVG groups — root · legs (thigh, shin, foot) · torso (clothing, pack, lanyard)
   · neck · head (hair, face: eyes, brows, mouth) · arms (upper, fore, hand) · holds — positioned by a solver from
   joint angles. The same markup is used two ways:
     figure(char, opts)  a static string (cards, thumbnails): transforms written inline;
     Puppet (05-perform) the live version: the groups are bound once and only their transforms change per frame.
   2.5D finish: three-tone cel shading on every segment (base · shade on the side away from the upper-left light ·
   a thin highlight on the lit edge), head turns through head views, a dimensional backpack and lanyard on their own
   pivots (secondary motion), contact shadows that react to foot height.                                          */

/* ── segment shapes (local: from 0,0 down to 0,L) ── */
export function capD(L, w0, w1) {
  const r0 = w0 / 2, r1 = w1 / 2;
  return 'M' + nf(-r0) + ',0L' + nf(-r1) + ',' + nf(L) + 'A' + nf(r1) + ',' + nf(r1) + ' 0 0 0 ' + nf(r1) + ',' + nf(L) + 'L' + nf(r0) + ',0A' + nf(r0) + ',' + nf(r0) + ' 0 0 0 ' + nf(-r0) + ',0Z';
}

export function capShadeD(L, w0, w1, k, flatTop) {
  const r0 = w0 / 2, r1 = w1 / 2, cx = k || 0.17, sy = Math.sqrt(1 - cx * cx);
  const top = flatTop ? 'M' + nf(cx * r0) + ',0L' + nf(r0) + ',0' : 'M' + nf(cx * r0) + ',' + nf(-sy * r0) + 'A' + nf(r0) + ',' + nf(r0) + ' 0 0 1 ' + nf(r0) + ',0';
  return top + 'L' + nf(r1) + ',' + nf(L) + 'A' + nf(r1) + ',' + nf(r1) + ' 0 0 1 ' + nf(cx * r1) + ',' + nf(L + sy * r1) + 'Z';
}

/* a segment with a calf / forearm swell: widths at top, at `at` of the length, and at the bottom */
export function swellD(L, w0, wm, w1, at) {
  const r0 = w0 / 2, rm = wm / 2, r1 = w1 / 2, ym = L * (at || 0.3);
  return 'M' + nf(-r0) + ',0C' + nf(-r0) + ',' + nf(ym * 0.6) + ' ' + nf(-rm) + ',' + nf(ym * 0.7) + ' ' + nf(-rm) + ',' + nf(ym) + 'L' + nf(-r1) + ',' + nf(L) + 'A' + nf(r1) + ',' + nf(r1) + ' 0 0 0 ' + nf(r1) + ',' + nf(L) +
    'L' + nf(rm) + ',' + nf(ym) + 'C' + nf(rm) + ',' + nf(ym * 0.7) + ' ' + nf(r0) + ',' + nf(ym * 0.6) + ' ' + nf(r0) + ',0A' + nf(r0) + ',' + nf(r0) + ' 0 0 0 ' + nf(-r0) + ',0Z';
}

/* a cel-shaded segment: base, shade on the far side of the light, a thin lit edge; `far` darkens it (depth) */
export function segm(L, w0, w1, c, far, o?) {
  o = o || {};
  const shape = o.swell ? swellD(L, w0, o.swell, w1, o.at) : capD(L, w0, w1);
  let out = path(shape, c);
  if (CFG.mono) return out;
  out += path(capShadeD(L, o.swell ? Math.min(w0, o.swell) : w0, w1, o.k, o.lower), 'shade');
  if (!far && !o.noHi) out += '<path d="M' + nf(-w0 * 0.3) + ',' + nf(o.lower ? w0 * 0.1 : w0 * 0.25) + 'L' + nf(-w1 * 0.3) + ',' + nf(L * 0.7) + '"' + ST('cream-50', Math.max(1, w0 * 0.12), 'opacity:.2') + '/>';
  if (far) out += path(shape, 'shade');
  return out;
}

export function bandL(y0, y1, w, c) { return rect(-w / 2, y0, w, y1 - y0, Math.min(1.6, (y1 - y0) / 2), c); }

/* ── hands (local: wrist at 0,0, pointing +y). ts = thumb side ── */
export function handsMarkup(c, far, ts) {
  const sk = c.skin, sh = CFG.mono ? '' : 'shade', k = c.id === 'C03' ? 1.2 : 1.08;
  const palm = function (w, l) { return path('M' + nf(-w) + ',-0.5C' + nf(-w - 0.4) + ',' + nf(l * 0.5) + ' ' + nf(-w * 0.8) + ',' + nf(l) + ' 0,' + nf(l + 0.4) + 'C' + nf(w * 0.8) + ',' + nf(l) + ' ' + nf(w + 0.4) + ',' + nf(l * 0.5) + ' ' + nf(w) + ',-0.5C' + nf(w * 0.6) + ',-2.4 ' + nf(-w * 0.6) + ',-2.4 ' + nf(-w) + ',-0.5Z', sk); };
  const thumb = function (x, y, r) { return grp('translate(' + nf(x) + ',' + nf(y) + ') rotate(' + nf(ts * -26) + ')', ell(0, 0, 1.9 * k, 3.4 * k, sk)); };
  const shd = function (w, l) { return sh ? path('M' + nf(w * 0.15) + ',' + nf(-1.5) + 'C' + nf(w * 0.9) + ',-1.2 ' + nf(w + 0.3) + ',' + nf(l * 0.5) + ' ' + nf(w * 0.7) + ',' + nf(l * 0.9) + 'C' + nf(w * 0.4) + ',' + nf(l) + ' ' + nf(w * 0.2) + ',' + nf(l * 0.6) + ' ' + nf(w * 0.15) + ',-1.5Z', 'shade') : ''; };
  const g = function (name, inner, show) { return '<g data-hd="' + name + '"' + (show ? '' : ' style="display:none"') + ' transform="scale(' + k + ')"' + '>' + inner + (far && sh ? '<g opacity=".6">' + inner.replace(/fill:[^;"]+/g, 'fill:' + col('shade')) + '</g>' : '') + '</g>'; };
  const open = thumb(ts * 3.5, 1.6, 1) + palm(4.3, 8.8) + shd(4.3, 8.8) + (sh ? '<path d="M' + nf(-ts * 1.3) + ',6.6L' + nf(-ts * 2.8) + ',4.4"' + ST('shade', 1) + '/>' : '');
  const fist = rect(-4.7, -2.2, 9.4, 8.6, 3.8, sk) + (sh ? rect(0.8, -1.8, 3.6, 7.8, 2.6, 'shade') + '<path d="M-3,3.6L3,3.6"' + ST('shade', 1.1) + '/>' : '');
  const point = rect(-4.6, -2, 9.2, 7.6, 3.6, sk) + rect(-1.4, 4, 2.9, 8.6, 1.45, sk) + thumb(ts * 3.6, 2.4, 1) + (sh ? rect(0.6, -1.6, 3.4, 6.6, 2.4, 'shade') : '');
  const wave = grp('rotate(' + nf(ts * -8) + ')', thumb(ts * 4.6, 0.6, 1) + palm(5, 9.6) + shd(5, 9.6) + (sh ? '<path d="M-1.6,5.4L-1.8,9.4M1.6,5.4L1.8,9.4"' + ST('shade', 0.9) + '/>' : ''));
  return g('open', open, true) + g('strap', fist, false) + g('point', point, false) + g('wave', wave, false) + '<g data-hd="pocket" style="display:none"></g>';
}

/* ── arms ── */
export function armUpperMarkup(c, far, sideish) {
  let t = c.top, w = t.sw, up = BASE.upper * c.body.arm, clr = far && sideish ? t.shade : t.c, o = '';
  if (t.sleeve === 'short') { o += segm(up, 8.4, 8, c.skin, far); o += segm(up * 0.55, w[0], w[1] - 1, clr, far, { noHi: true }) + bandL(up * 0.5, up * 0.55, w[1] - 0.5, 'shade'); }
  else if (t.sleeve === 'rolled') o += segm(up + 2, w[0], w[1], clr, far);
  else o += segm(up, w[0], w[1], clr, far);
  return o;
}

export function armForeMarkup(c, far, sideish) {
  let t = c.top, w = t.sw, fo = BASE.fore * c.body.arm, clr = far && sideish ? t.shade : t.c, o = '';
  if (t.sleeve === 'short') o += segm(fo, 8, 7.2, c.skin, far, { lower: true, swell: 8.8, at: 0.25 });
  else if (t.sleeve === 'rolled') o += segm(fo, 8.6, 7.4, c.skin, far, { lower: true, swell: 9.6, at: 0.3 }) + bandL(-1, fo * 0.16, w[1] + 1.5, t.cuff || t.shade) + (CFG.mono ? '' : bandL(fo * 0.12, fo * 0.16, w[1] + 1.5, 'shade'));
  else if (t.sleeve === 'three') o += segm(fo, 8, 7, c.skin, far, { lower: true }) + segm(fo * 0.5, w[1], w[2], clr, far, { noHi: true, lower: true });
  else o += segm(fo, w[1], w[2], clr, far, { lower: true }) + (t.cuff ? bandL(fo * 0.86, fo * 0.98, w[2] + 0.5, t.cuff) : '');
  if (!far && c.acc.indexOf('watch') > -1) o += '<g data-acc="watch">' + bandL(fo * 0.8, fo * 0.88, 8.2, 'forest-950') + bandL(fo * 0.82, fo * 0.86, 5, 'mustard-300') + '</g>';
  if (far && c.acc.indexOf('bracelet') > -1) o += '<g data-acc="bracelet">' + bandL(fo * 0.82, fo * 0.88, 8.4, 'terracotta-500') + '</g>';
  if (c.acc.indexOf('bangles') > -1) o += '<g data-acc="bangles">' + bandL(fo * 0.78, fo * 0.82, 8.4, 'mustard-500') + bandL(fo * 0.85, fo * 0.89, 8.2, 'mustard-300') + '</g>';
  return o;
}

/* ── legs ── */
export function thighMarkup(c, far, view) {
  let w = c.bottom.w, L = BASE.thigh * c.body.leg, o = segm(L, w[0], w[1], c.bottom.c, far);
  if (c.bottom.kind === 'cargo') o += rect(-4, L * 0.62 - 5, 8, 10, 2, 'shade') + (CFG.mono ? '' : rect(-4, L * 0.62 - 5, 8, 2.4, 1, 'shade'));
  if (view !== 'side' && !far && !CFG.mono && (c.bottom.kind === 'wide' || c.bottom.kind === 'straight')) o += '<path d="M0,' + nf(L * 0.3) + 'L0,' + nf(L + 1) + '"' + ST('cream-50', 0.9, 'opacity:.35') + '/>';
  return o;
}

export function shinMarkup(c, far, view) {
  let w = c.bottom.w, L = BASE.shin * c.body.leg, b = c.bottom, cuffed = b.cuffed, jog = b.kind === 'joggers', o = '';
  const Lc = cuffed || jog ? L - 5 : L;
  const slimK = b.kind === 'slim' || b.kind === 'straight' ? 1.08 : b.kind === 'joggers' ? 1.04 : 1;
  o += segm(Lc, w[1], w[2], b.c, far, { lower: true, swell: slimK > 1 ? w[1] * slimK : null, at: 0.32 });
  if (cuffed) o += bandL(Lc - 0.5, L, 7, c.skin) + bandL(Lc * 0.88, Lc + 0.5, w[2] + 2, b.hemCol || b.c) + (CFG.mono ? '' : bandL(Lc * 0.88, Lc * 0.88 + 1.6, w[2] + 2, 'cream-50'));
  else if (jog) o += bandL(Lc * 0.88, Lc + 1, w[2] + 1, b.hemCol || b.c);
  if (view !== 'side' && !far && !CFG.mono && (b.kind === 'wide' || b.kind === 'straight')) o += '<path d="M0,-1L0,' + nf(Lc * 0.86) + '"' + ST('cream-50', 0.9, 'opacity:.35') + '/>';
  return o;
}

/* shoe, local: ankle-ground point at 0,0 (sole bottom at y≈3); side shoes point +x */
export function footMarkup(c, far, view) {
  let sh = c.shoes, L = sh.len, hgt = sh.chunky ? 11 : sh.flat ? 7 : 9.5, o = '';
  if (view === 'side' || view === 'three') {
    o += path('M-6,' + nf(-hgt + 2) + 'C-6,' + nf(-hgt - 1) + ' ' + nf(L * 0.45) + ',' + nf(-hgt - 1) + ' ' + nf(L - 5) + ',' + nf(-hgt * 0.45) + 'C' + nf(L) + ',' + nf(-hgt * 0.2) + ' ' + nf(L) + ',3 ' + nf(L - 4) + ',3L-6,3Z', sh.c);
    if (!CFG.mono) {
      o += path('M-6,' + nf(-hgt * 0.2) + 'L' + nf(L - 0.6) + ',' + nf(-hgt * 0.2) + 'C' + nf(L) + ',' + nf(-hgt * 0.05) + ' ' + nf(L) + ',3 ' + nf(L - 4) + ',3L-6,3Z', 'shade');
      if (!sh.flat) o += '<path d="M' + nf(L * 0.2) + ',' + nf(-hgt + 1) + 'L' + nf(L * 0.5) + ',' + nf(-hgt * 0.62) + '"' + ST('cream-50', 1, 'opacity:.55') + '/>';
      if (!far) o += ell(L * 0.62, -hgt * 0.62, L * 0.12, 1.3, 'cream-50', 'opacity:.3');
    }
    o += rect(-6.5, 0, L + 2, 3.4, 1.7, sh.sole);
    if (far && !CFG.mono) o += path('M-6,' + nf(-hgt + 2) + 'C-6,' + nf(-hgt - 1) + ' ' + nf(L * 0.45) + ',' + nf(-hgt - 1) + ' ' + nf(L - 5) + ',' + nf(-hgt * 0.45) + 'C' + nf(L) + ',' + nf(-hgt * 0.2) + ' ' + nf(L) + ',3 ' + nf(L - 4) + ',3.4L-6.5,3.4Z', 'shade');
    return view === 'three' ? grp('scale(.82,1)', o) : o;
  }
  const w = L * 0.72, x0 = -w / 2, x1 = w / 2, yb = 3.5, yt = yb - hgt - 1;
  o += path('M' + nf(x0) + ',' + nf(yb) + 'L' + nf(x0) + ',' + nf(yt + hgt * 0.5) + 'Q' + nf(x0) + ',' + nf(yt) + ' 0,' + nf(yt) + 'Q' + nf(x1) + ',' + nf(yt) + ' ' + nf(x1) + ',' + nf(yt + hgt * 0.5) + 'L' + nf(x1) + ',' + nf(yb) + 'Z', sh.c);
  if (!CFG.mono) {
    o += path('M' + nf(w * 0.08) + ',' + nf(yt + 0.5) + 'Q' + nf(x1) + ',' + nf(yt) + ' ' + nf(x1) + ',' + nf(yt + hgt * 0.5) + 'L' + nf(x1) + ',' + nf(yb) + 'L' + nf(w * 0.08) + ',' + nf(yb) + 'Z', 'shade');
    if (!sh.flat && view !== 'back') o += '<path d="M-2.4,' + nf(yt + 2.2) + 'L2.4,' + nf(yt + 2.2) + 'M-2.4,' + nf(yt + 4.6) + 'L2.4,' + nf(yt + 4.6) + '"' + ST('cream-50', 1, 'opacity:.6') + '/>';
    if (!far) o += ell(x0 + w * 0.28, yt + 2.4, w * 0.16, 1.2, 'cream-50', 'opacity:.25');
  }
  o += rect(x0 - 0.5, yb - 3.5, w + 1, 3.5, 1.7, sh.sole);
  return o;
}

/* ── the backpack, dimensional (torso-local; pivot at the top of the straps) ── */
export function packMarkup(c, view, state, kS?) {
  let T = BASE.torso * c.body.torso, sh = c.body.sh, psh = Math.max(sh, c.top.shW * (kS || 1) - 1), m = CFG.mono, o = '';
  const body = 'forest-800', panel = 'forest-700';
  const star = function (x, y, r) { return (m ? '' : star4(x + 0.6, y + 0.8, r, 'shade')) + star4(x, y, r, 'mustard-500'); };
  if (view === 'back') {
    const x0 = -psh + 2.5, w = 2 * psh - 5, y0 = -T + 5, h = 48;                /* narrower than the shoulders: the arms read on both sides */
    o += rect(x0, y0, w, h, 11, body);
    if (!m) o += rect(x0, y0, w, 11, 10, 'cream-50', 'opacity:.1') + rect(x0 + w - 7, y0 + 4, 7, h - 8, 3, 'shade') + rect(x0, y0 + 4, 4, h - 8, 2, 'cream-50', 'opacity:.08');
    o += pline([[-6, y0 + 1], [-5, y0 - 7], [5, y0 - 7], [6, y0 + 1]], body, 3.6);
    o += rect(x0 + 5, y0 + 25, w - 10, 20, 7, panel) + (m ? '' : rect(x0 + 5, y0 + 25, w - 10, 3, 1.5, 'cream-50', 'opacity:.14') + rect(x0 + w - 11, y0 + 27, 6, 16, 3, 'shade'));
    o += pline([[x0 + 8, y0 + 25.5], [x0 + w - 8, y0 + 25.5]], 'mustard-500', 1.6) + rect(x0 + w * 0.62, y0 + 26, 2.4, 5, 1, 'mustard-300');
    o += star(0, y0 + 13, 5) + rect(x0 + w - 5, y0 + 31, 4, 9, 2, 'terracotta-500');
    if (!m) o += ell(0, y0 + h + 1, w * 0.42, 2.4, 'shade');
    return o;
  }
  if (view === 'side') {
    const bx = -sh * 0.62 - 20;
    o += rect(bx, -T + 5, 21, 46, 8, body) + (m ? '' : rect(bx, -T + 5, 6, 46, 3, 'cream-50', 'opacity:.1') + rect(bx + 15, -T + 8, 6, 40, 3, 'shade'));
    o += rect(bx - 2, -T + 25, 10, 21, 4, panel) + (m ? '' : rect(bx - 2, -T + 25, 10, 2.6, 1.3, 'cream-50', 'opacity:.14'));
    o += star(bx + 10, -T + 16, 4) + rect(bx + 3, -T + 2, 8, 4, 2, body);
    return o;
  }
  if (view === 'three') {
    const tx = -sh - 13;
    o += rect(tx, -T + 6, 22, 44, 9, body) + (m ? '' : rect(tx, -T + 6, 6, 44, 3, 'cream-50', 'opacity:.1') + rect(tx + 15, -T + 9, 7, 38, 3, 'shade'));
    o += rect(tx - 1, -T + 26, 11, 20, 4, panel) + star(tx + 9, -T + 18, 3.5);
    return o;
  }
  const pw = Math.max(sh, c.top.shW) + 4;
  return rect(-pw, -T + 4, 2 * pw, 44, 11, 'forest-900') + (m ? '' : rect(-pw, -T + 4, 5, 44, 3, 'cream-50', 'opacity:.06'));
}

export function strapsMarkup(c, view, state) {
  let T = BASE.torso * c.body.torso, one = state === 'one', o = '';
  const strap = function (pts, w) { return pline(pts, 'forest-800', w) + (CFG.mono ? '' : pline(pts.map(function (p) { return [p[0] - w * 0.18, p[1]]; }), 'cream-50', w * 0.25, 'opacity:.18')); };
  if (view === 'front') { if (!one) o += strap([[-10, -T + 1], [-11.5, -T + 36]], 5); o += strap([[10, -T + 1], [11.5, -T + 36]], 5); if (!CFG.mono) o += rect(8.5, -T + 22, 5.5, 3.4, 1, 'cream-200') + (one ? '' : rect(-14, -T + 22, 5.5, 3.4, 1, 'cream-200')); }
  if (view === 'three') { if (!one) o += strap([[-6, -T + 1], [-7, -T + 34]], 4.6); o += strap([[12, -T + 1], [12, -T + 34]], 4.6); }
  if (view === 'side') o += strap([[2, -T + 1], [6, -T + 30]], 4.4) + (CFG.mono ? '' : rect(3.5, -T + 18, 5, 3.2, 1, 'cream-200'));
  if (view === 'back') { const sh = Math.max(c.body.sh, c.top.shW - 1); if (one) o += pline([[sh - 6, -T], [sh - 3, -T + 14]], 'forest-800', 4); }
  return o;
}

/* carried in one hand: hangs from the hand by its loop (local: hand at 0,0) */
export function packHangMarkup(view) {
  if (view === 'side') return pline([[-3, -2], [-3, 5], [3, 5], [3, -2]], 'forest-800', 3) + rect(-11, 4, 22, 36, 8, 'forest-800') + rect(-9, 22, 18, 14, 5, 'forest-700') + star4(0, 15, 3.6, 'mustard-500') + (CFG.mono ? '' : rect(5, 6, 6, 32, 3, 'shade'));
  return pline([[-4, -2], [-4, 5], [4, 5], [4, -2]], 'forest-800', 3) + rect(-15, 4, 30, 38, 9, 'forest-800') + (CFG.mono ? '' : rect(-15, 4, 30, 8, 7, 'cream-50', 'opacity:.1') + rect(8, 7, 7, 32, 3, 'shade')) +
    rect(-12, 23, 24, 16, 6, 'forest-700') + pline([[-10, 23], [10, 23]], 'mustard-500', 1.4) + star4(0, 14, 4, 'mustard-500') + rect(9, 27, 4, 8, 2, 'terracotta-500');
}

/* the senior's lanyard: card with an edge, on its own pivot at the neck (torso-local) */
export function lanyardMarkup(c, view) {
  const T = BASE.torso * c.body.torso;
  if (view === 'front' || view === 'three') {
    const dx = view === 'three' ? 3 : 0;
    return pline([[-5 + dx, -T], [dx, -T + 24], [5 + dx, -T]], 'mustard-500', 1.8) + (CFG.mono ? '' : rect(-5 + dx + 0.8, -T + 24, 10, 13, 2, 'shade')) +
      rect(-5 + dx, -T + 23, 10, 13, 2, 'cream-50') + rect(-3 + dx, -T + 27, 6, 2.4, 1, 'forest-800') + star4(dx, -T + 32.5, 2, 'terracotta-500') + (CFG.mono ? '' : rect(-5 + dx, -T + 23, 10, 2.2, 1, 'mustard-300'));
  }
  if (view === 'side') return pline([[3, -T], [8, -T + 22]], 'mustard-500', 1.8) + rect(5, -T + 21, 6, 12, 1.6, 'cream-50') + (CFG.mono ? '' : rect(9, -T + 22, 2, 10, 1, 'shade'));
  return pline([[-6, -T], [0, -T + 4], [6, -T]], 'mustard-500', 1.8);
}

/* the photographer's camera on its strap (torso-local) */
export function cam2Markup(c, view) {
  const T = BASE.torso * c.body.torso, sh = c.body.sh, m = CFG.mono;
  if (view === 'front' || view === 'three') { const cx = view === 'three' ? 8 : 4; return pline([[-sh + 3, -T + 1], [cx, -18]], 'cloth-charcoal', 2.2) + rect(cx - 9, -24, 18, 12, 3, 'cloth-charcoal') + (m ? '' : rect(cx - 9, -24, 18, 3, 1.5, 'cream-50', 'opacity:.18')) + circ(cx, -18, 4, 'cream-200') + circ(cx, -18, 2, 'cloth-charcoal') + (m ? '' : circ(cx - 1, -19, 0.8, 'cream-50')); }
  if (view === 'side') return pline([[0, -T + 1], [6, -20]], 'cloth-charcoal', 2.2) + rect(2, -25, 14, 11, 3, 'cloth-charcoal') + circ(14, -19.5, 3.6, 'cream-200');
  return pline([[sh - 3, -T + 1], [-6, -18]], 'cloth-charcoal', 2.2);
}

/* ── heads: one group per head view; the face is its own group (blink, look, expressions) ── */
export function headVariantMarkup(c, hv, o) {
  o = o || {};
  let rx = c.head[0], ry = c.head[1], F = c.face || FACE0, mono = CFG.mono || c.skin === 'stranger', out = head2(c, hv, null, o.hairCol, { bare: o.bare, noFace: true });
  if (!mono && (hv === 'front' || hv === 'three')) {
    const sx = hv === 'three' ? 2 : 0;
    const cheek = path('M' + nf(rx * 0.6 + sx) + ',' + nf(-ry * 0.3) + 'Q' + nf(rx * 0.92 + sx) + ',' + nf(ry * 0.2) + ' ' + nf(rx * F.chin + sx) + ',' + nf(ry * 0.88) + 'Q' + nf(rx * 0.52 + sx) + ',' + nf(ry * 0.56) + ' ' + nf(rx * 0.6 + sx) + ',' + nf(-ry * 0.3) + 'Z', 'shade');
    out = cheekInsert(out, cheek);
  }
  return '<g data-hv="' + hv + '">' + out + (mono ? '' : '<g data-face="' + hv + '">' + face2(c, hv, o.face || 'neutral', o.down || 0) + '</g>') + '</g>';
}

/* put the cheek shadow right after the head shape (before hair), so hair overlaps it */
export function cheekInsert(headSvg, cheek) {
  const m = headSvg.match(/<path d="M[^"]*"[^>]*\/>/g) || [];
  /* head2 draws ears (ellipses) then the head path; the first <path> is the head shape */
  const i = headSvg.indexOf(m[0]); if (i < 0) return headSvg + cheek;
  const j = i + m[0].length;
  return headSvg.slice(0, j) + cheek + headSvg.slice(j);
}

export function holdMarkup(S) {
  const k = S.hold; if (!k) return '';
  if (k === 'camera-face') { const t3 = S.hv === 'three' ? 5 : 0; return grp('translate(' + nf(S.headX) + ',' + nf(S.headY) + ') rotate(' + nf(S.headTilt) + ')' + (S.hflip ? ' scale(-1,1)' : ''), rect(-11 + t3, -6, 24, 15, 3.5, 'cloth-charcoal') + (CFG.mono ? '' : rect(-11 + t3, -6, 24, 4, 2, 'cream-50', 'opacity:.16')) + circ(3 + t3, 1.5, 5.5, 'cream-200') + circ(3 + t3, 1.5, 2.6, 'cloth-charcoal') + rect(-8 + t3, -9.5, 7, 3.6, 1.4, 'cloth-charcoal')); }
  if (k === 'guitar') return S.view === 'front' ? grp('translate(' + nf(S.H0[0] + 4) + ',' + nf(S.H0[1] - 12) + ') scale(1.3)', guitarShape()) : '';
  return held2(k, S.AR[2], S.AL[2], S.view, S.c);
}

export function shadowMarkup(S) {
  let c = S.c, L = c.shoes.len, out = '';
  if (S.sitting) return ell(S.H0[0], S.H0[1] + 6, 26, 4.5, 'shade');
  [[S.LL, S.gL], [S.LR, S.gR]].forEach(function (q) {
    const h = Math.max(0, q[1]), k = 1 - Math.min(1, h / 34), x = q[0][2][0] + (S.side ? L * 0.3 : S.three ? L * 0.22 : 0);
    out += ell(x, 1.5, L * 0.72 * (0.6 + 0.4 * k), 3.2 * (0.6 + 0.4 * k), 'shade', 'opacity:' + nf(0.35 + 0.65 * k));
  });
  return ell(S.H0[0], 1.5, 24, 4, 'shade', 'opacity:.55') + out;
}

/* ── markup: the parts of one view rig, in draw order ── */
export function rigOrder(view, bh, fsit?) {
  const side = view === 'side' || view === 'three';
  let o = ['shadow', 'packB', 'accB'];
  if (side) o.push('aL'); if (!fsit) o.push('lL', 'lR');
  o.push('neck', 'torso');
  if (fsit) o.push('lL', 'lR');                       /* seated facing us: the knees come forward over the shirt hem */
  o.push('straps', 'acc', 'lany', 'cam2', 'accN', 'holdB');
  if (view === 'back') o.push('aL', 'aR', 'packT', 'head');
  else if (side) o = o.concat(bh === 'R' ? ['aR', 'head'] : ['head', 'aR']);
  else o = o.concat((bh === 'L' ? ['aL'] : []).concat(bh === 'R' ? ['aR'] : []).concat(['head']).concat(bh === 'L' ? [] : ['aL']).concat(bh === 'R' ? [] : ['aR']));
  o.push('packH', 'hold');
  return o;
}

/* build one view rig. o: { bare, hairCol, heads: [views] (puppets carry several head views), shadow, kS } */
export function rigViewParts(c, view, o) {
  o = o || {};
  const side = view === 'side' || view === 'three', bare = !!o.bare, T = BASE.torso * c.body.torso, hasPack = c.acc.indexOf('backpack') > -1 && !bare;
  const cf = Object.assign({}, c, { acc: bare ? [] : c.acc.filter(function (a) { return a !== 'backpack' && a !== 'lanyard' && a !== 'camera2'; }) });
  const accP = { T: T, pack: 'off', kS: 1, slump: 0 };
  const parts: Record<string, string> = {};
  parts.shadow = o.shadow ? '<g data-j="shadow"></g>' : '';
  const packState = function (st, inner) { return '<g data-pk="' + st + '">' + inner + '</g>'; };
  if (hasPack) {
    const bodyB = view === 'front' || view === 'three';
    parts.packB = bodyB ? '<g data-j="pack">' + packState('both', packMarkup(c, view, 'both')) + packState('one', grp(view === 'front' ? 'rotate(-8 ' + c.body.sh + ' ' + (-T + 4) + ')' : 'rotate(10 ' + (-c.body.sh) + ' ' + (-T + 6) + ')', view === 'front' ? rect(c.body.sh * 0.1, -T + 13, c.body.sh + 9, 42, 10, 'forest-900') : packMarkup(c, view, 'one'))) + '</g>' : '';
    parts.straps = '<g data-j="straps">' + packState('both', strapsMarkup(c, view, 'both') + (view === 'side' ? packMarkup(c, view, 'both') : '')) + packState('one', strapsMarkup(c, view, 'one') + (view === 'side' ? grp('translate(-2,8) rotate(9 ' + (-c.body.sh * 0.6) + ' ' + (-T + 6) + ')', packMarkup(c, view, 'one')) : '')) + '</g>';
    parts.packT = view === 'back' ? '<g data-j="packT">' + packState('both', packMarkup(c, view, 'both')) + packState('one', grp('translate(5,9) rotate(9 ' + c.body.sh + ' ' + (-T + 6) + ')', packMarkup(c, view, 'one'))) + '</g>' : '';
    parts.packH = '<g data-j="packH"><g data-pk="hand">' + packHangMarkup(view) + '</g></g>';
  } else { parts.packB = parts.straps = parts.packT = parts.packH = ''; }
  parts.accB = bare ? '' : '<g data-j="accB">' + accBehind(cf, view, accP) + '</g>';
  const arm = function (n, far) {
    const ts = side ? -1 : (n === 'aL' ? -1 : 1);
    return '<g data-j="' + n + '"><g data-j="' + n + '2">' + armForeMarkup(c, far, side) + '</g><g data-j="' + n + '1">' + armUpperMarkup(c, far, side) + '</g><g data-j="' + n + '3">' + handsMarkup(c, far, ts) + '</g></g>';
  };
  const legM = function (n, far) { return '<g data-j="' + n + '"><g data-j="' + n + '2">' + shinMarkup(c, far, view) + '</g><g data-j="' + n + '1">' + thighMarkup(c, far, view) + '</g><g data-j="' + n + '3">' + footMarkup(c, far, view) + '</g></g>'; };
  parts.aL = arm('aL', side); parts.aR = arm('aR', false);
  parts.lL = legM('lL', side); parts.lR = legM('lR', false);
  parts.neck = '<g data-j="neck">' + rect(-c.body.neckW, -7, 2 * c.body.neckW, 13, 3, c.skin) + (CFG.mono || c.skin === 'stranger' || view === 'back' ? '' : rect(-c.body.neckW, 1, 2 * c.body.neckW, 5, 2, 'shade')) + '</g>';
  parts.torso = '<g data-j="torso">' + torso2(c, view, T, 1) + '</g>';
  parts.acc = bare ? '' : '<g data-j="acc">' + accOver(cf, view, accP) + '</g>';
  parts.lany = !bare && c.acc.indexOf('lanyard') > -1 ? '<g data-j="lany">' + lanyardMarkup(c, view) + '</g>' : '';
  parts.cam2 = !bare && c.acc.indexOf('camera2') > -1 ? '<g data-j="cam2">' + cam2Markup(c, view) + '</g>' : '';
  parts.accN = bare ? '' : '<g data-j="accN">' + accNeck(c, view) + '</g>';
  parts.holdB = '<g data-j="holdB"></g>';
  const heads = o.heads || [view];
  parts.head = '<g data-j="head">' + heads.map(function (hv, i) { return headVariantMarkup(c, hv, { bare: bare, hairCol: o.hairCol, face: o.face, down: o.down }).replace('<g data-hv="' + hv + '"', '<g data-hv="' + hv + '"' + (i ? ' style="display:none"' : '')); }).join('') + '</g>';
  parts.hold = '<g data-j="hold"></g>';
  return parts;
}
