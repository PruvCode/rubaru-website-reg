import { CFG } from '../core/color';
import { POSES } from '../cast/poses';
import { building, bush, gateParts, haloSVG, pixelEdge, pixels, ringsSVG, tree } from './kit';
import { ell, grp, nf, path, pline, rect, uid } from '../core/svg';
import { figure } from '../rig/figure';
import { walkPose } from '../rig/walk';

/* reveal text behind a passing object: visible right of x (in the text's own px) */

/* ── shared environment pieces ── */
/* the campus at the gate (World A and World D share it, so Beat 13 can mirror Beat 01) */
export function campus(m, o?) {
  o = o || {};
  const W = m ? 390 : 1440, H = m ? 844 : 900, hz = o.hz || (m ? 628 : 640), cx = o.cx || (m ? 196 : 905), k = (m ? 0.62 : 1) * (o.k || 1), gw = 400 * k, gh = 300 * k;
  const gold = !!o.gold;
  let far = rect(0, hz, W + 400, H - hz + 200, 0, gold ? 'cream-300' : 'cream-200');
  far += path('M' + (cx - 64 * k) + ',' + hz + 'L' + (cx + 64 * k) + ',' + hz + 'L' + (m ? 420 : 1500) + ',' + H + 'L' + (m ? 40 : 560) + ',' + H + 'Z', gold ? 'cream-200' : 'cream-50');
  far += pline([[cx, hz + 8], [m ? 230 : 1030, H]], 'mustard-500', 3 * k, 'stroke-dasharray:' + 18 * k + ' ' + 22 * k);
  far += pline([[0, hz], [W + 400, hz]], 'forest-950', 1, 'opacity:.25');
  let bk = '';
  bk += building(cx - 230 * k, hz, 150 * k, 150 * k, { face: 'forest-200', side: 'forest-400', win: gold ? 'mustard-300' : 'cream-50', depth: 18 * k, sunX: cx });
  bk += building(cx - 70 * k, hz, 250 * k, 236 * k, { face: 'cream-50', side: 'cream-300', win: gold ? 'mustard-300' : 'forest-200', depth: 24 * k, band: 26 * k, bandCol: 'terracotta-500', sunX: cx });
  bk += building(cx + 200 * k, hz, 170 * k, 170 * k, { face: 'forest-100', side: 'forest-200', win: gold ? 'mustard-300' : 'cream-50', depth: 18 * k, sunX: cx });
  bk += tree(cx - 270 * k, hz, 0.9 * k, { leaf: 'forest-400', leaf2: 'forest-200', px: 5 }) + tree(cx + 150 * k, hz + 2, 0.75 * k, { leaf: 'forest-400', leaf2: 'forest-200' }) + tree(cx + 380 * k, hz, 1.05 * k, { leaf: 'forest-600', leaf2: 'forest-400', px: 9 });
  bk += bush(cx - 160 * k, hz + 4, 0.8 * k, 'forest-400') + bush(cx + 120 * k, hz + 4, 0.7 * k, 'forest-400');
  let people = '';
  if (!o.empty) {
    [[cx - 40, 0.4, 1, 1], [cx + 30, 0.38, -1, 'stand-back'], [cx + 70, 0.37, 3, -1], [cx - 110, 0.36, -1, 'stand-back'], [cx + 150, 0.39, 2, -1]].forEach(function (s, i) {
      const pose = typeof s[3] === 'string' ? s[3] : walkPose('fresher', s[2]);
      people += '<g data-stranger="' + i + '">' + figure(i % 2 ? 'stranger2' : 'stranger', { x: m ? cx + (s[0] - cx) * k : s[0], y: hz + 10 + (i % 2) * 6, s: s[1] * k, pose: typeof s[3] === 'string' ? s[3] : POSES['walk-' + 'abcd'.charAt(s[2])], facing: typeof s[3] === 'string' ? 1 : s[3], mono: 'stranger' }) + '</g>';
    });
    if (o.senior !== false) people += figure('senior', { x: cx + 105 * k, y: hz + 14, s: 0.4 * k, pose: 's-pocket-front' });
  }
  const g = gateParts(cx, hz + 8, gw, gh, { pillar: 44 * k, beam: 40 * k, labelSize: 15 * k });
  const id = uid('gc');
  const clipL = '<clipPath id="' + id + 'l"><rect x="-200" y="0" width="' + (cx + 200) + '" height="1200"/></clipPath>';
  const clipR = '<clipPath id="' + id + 'r"><rect x="' + cx + '" y="0" width="2000" height="1200"/></clipPath>';
  return {
    far: far, back: bk, people: people,
    gateL: '<defs>' + clipL + '</defs>' + g.left + '<g clip-path="url(#' + id + 'l)">' + g.sign + '</g>',
    gateR: '<defs>' + clipR + '</defs>' + g.right + '<g clip-path="url(#' + id + 'r)">' + g.sign + '</g>',
    gate: g.left + g.right + g.sign, cx: cx, hz: hz
  };
}

/* a foreground foliage clump (parallax 1.3), with a pixelated edge */
export function foliage(x, base, s, o) {
  o = o || {};
  const a = o.c || 'forest-600', b = o.c2 || 'forest-400';
  let out = ell(-40, -30, 70, 46, a) + ell(30, -46, 64, 54, b) + ell(90, -24, 60, 38, a) + ell(-10, -70, 46, 40, b) + ell(60, -90, 38, 34, a);
  out += pixelEdge(20, -70, 80, { cols: [a, b], n: 10, from: -120, to: 20, sizes: [8, 12, 16], spread: 26, seed: o.seed || 41 });
  return grp('translate(' + nf(x) + ',' + nf(base) + ') scale(' + nf(s || 1) + ')', out, ' class="rb-foliage"');
}

/* a broad stone step (Beat 13): top lip, face, lower step */
export function stepsBand(x, y, w, h) {
  return rect(x, y, w, h, 0, 'cream-200') + rect(x, y, w, 10, 0, 'cream-50') + rect(x, y + 10, w, 6, 0, 'shade') + rect(x, y + h * 0.42, w, h, 0, 'cream-100') + rect(x, y + h * 0.42, w, 6, 0, 'cream-50') + rect(x, y + h * 0.42 + 6, w, 5, 0, 'shade');
}

/* a pixel cloud used when one object breaks apart and rebuilds as the next */
export function pxCloud(cx, cy, r, cols, seed, n) {
  return pixels(cx - r, cy - r, 2 * r, 2 * r, { cols: cols, n: n || 26, sizes: [8, 12, 16, 24], seed: seed || 5 });
}

/* lamp post with a switchable glow (World B dusk) */
/* lamp post with a switchable glow (World B dusk): the head glows and throws a pool of light on the ground; data-lx lets the
   world switch the lamps on one after another, as the walkers pass them */
export function lampLit(x, base, h) {
  const m = CFG.mono;
  return '<g class="rb-lamp" data-lx="' + nf(x) + '">' + (m ? '' : ell(x + 3, base + 1, 16, 3, 'shade', 'opacity:.7')) +
    '<g data-glow="1" style="opacity:0">' + haloSVG(x, base - h - 2, 70, 'mustard-300', 0.9) + ell(x, base + 2, 64, 9, 'mustard-300', 'opacity:.35') + ell(x, base + 2, 30, 4.5, 'mustard-300', 'opacity:.45') + '</g>' +
    rect(x - 2.5, base - h, 5, h, 2, 'forest-900') + (m ? '' : rect(x + 0.2, base - h, 2.3, h, 1.2, 'shade')) + rect(x - 5, base - 8, 10, 8, 2, 'forest-900') +
    rect(x - 11, base - h - 7, 22, 9, 4, 'forest-900') + (m ? '' : rect(x - 11, base - h - 7, 22, 2.6, 1.3, 'cream-50', 'opacity:.18')) + rect(x - 8, base - h + 1, 16, 3.5, 1.5, 'mustard-300') + '</g>';
}

/* the night sky shared by the end of World B and the start of World C (identical, so the hand-off is invisible) */
export function nightSky(m) {
  const W = m ? 390 : 1440, H = m ? 844 : 900, hz = m ? 560 : 600, mx = m ? 280 : 1040, my = 300;
  return rect(0, 0, W, H, 0, 'forest-800') + rect(0, hz, W, H - hz, 0, 'forest-900') +
    '<g data-l="moon">' + haloSVG(mx, my, m ? 200 : 360, 'mustard-500', 0.55) + ringsSVG(mx, my, m ? [110, 160] : [200, 270, 350], 'mustard-300', 1) + '</g>' +
    pixels(0, 0, W, m ? 200 : 260, { cols: ['forest-600', 'forest-700'], n: m ? 8 : 16, sizes: [8, 12], seed: 77 });
}
