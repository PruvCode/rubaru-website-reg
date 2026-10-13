import { DANCE } from '../cast/poses';
import { ROLE_POSES, footShadow } from '../cast/cast';
import { bunting, haloSVG, pixels, prop, ringsSVG, stringLights } from '../world/kit';
import { col } from '../core/color';
import { ell, grp, nf, path, rect, star4, svgDoc, uid } from '../core/svg';
import { figure } from '../rig/figure';
import { poseObj } from '../motion/pose';
import { puppetSVG } from '../rig/puppet-markup';

/* ── event worlds: the same composition is the card art AND the full-screen world it expands into ── */
export function partyWorld(w, h, o) {
  o = o || {};
  const gy = h * (o.gy || 0.84), k = o.k || Math.min(w / 520, gy / 384), cx = w * 0.5, S = o.s || 1.32 * k;
  let bg = rect(0, 0, w, h, 0, 'forest-900') + haloSVG(cx, gy - 150 * k, 320 * k, 'mustard-500', 0.55) + ringsSVG(cx, gy - 150 * k, [150 * k, 215 * k], 'mustard-300', 1);
  bg += stringLights(-10, 60 * k, w + 10, 40 * k, 34 * k, Math.max(10, Math.round(w / 44)));
  const beam = function (x, c) { return grp('translate(' + nf(x) + ',' + nf(-10) + ')', '<g class="rb-sway" data-beam="1">' + path('M-6,0L6,0L' + nf(110 * k) + ',' + nf(gy + 10) + 'L' + nf(-110 * k) + ',' + nf(gy + 10) + 'Z', c, 'opacity:.16') + rect(-9, -4, 18, 16, 3, 'forest-950') + '</g>'); };
  bg += beam(w * 0.18, 'mustard-300') + beam(w * 0.82, 'cream-50') + prop('disco', { x: cx, y: 100 * k, s: 0.9 * k });
  bg += rect(0, gy, w, h - gy, 0, 'forest-800') + rect(0, gy, w, 10 * k, 0, 'terracotta-500');
  bg += star4(w * 0.12, 150 * k, 9 * k, 'mustard-300') + star4(w * 0.88, 170 * k, 7 * k, 'cream-50') + star4(w * 0.68, 70 * k, 5 * k, 'cream-50');
  const cast = o.cast || [['muse', -0.28, 'm-play', 'm-laugh'], ['fresher', 0, 'f-dance', 'f-laugh'], ['senior', 0.28, 's-dance', 'cheer']];
  const frame = function (q) { return cast.map(function (c) { const y = gy + (c[0] === 'fresher' ? 14 * k : 4); return footShadow(cx + c[1] * w, y, 26 * S) + figure(c[0], { x: cx + c[1] * w, y: y, s: S * (c[0] === 'fresher' ? 1.1 : 1), pose: q ? c[3] : c[2], noPack: true, facing: c[4] || 1 }); }).join('');
  /* live (the homepage carousel): each dancer is a rig that loops between two poses on the beat (05-zperform cardPerformers) */
  if (o.live) { const lc = cast.map(function (c, i) { const y = gy + (c[0] === 'fresher' ? 14 * k : 4), x = cx + c[1] * w, sc = S * (c[0] === 'fresher' ? 1.1 : 1), A = DANCE[c[0]] || [c[2], c[3]];
      const views = [poseObj(A[0]).view || 'front', poseObj(A[1]).view || 'front'].filter(function (v, j, a) { return a.indexOf(v) === j; });
      return '<g data-loop="dance" data-pa="' + A[0] + '" data-pb="' + A[1] + '" data-i="' + i + '" data-x="' + nf(x) + '" data-y="' + nf(y) + '" data-s="' + nf(sc) + '" data-f="' + (c[4] || 1) + '">' + puppetSVG('cp' + uid(), c[0], { views: views, x: x, y: y, s: sc }) + '</g>'; }).join('');
    return { bg: bg, cast: [lc, lc], fx: fx, gy: gy }; } };
  var fx = pixels(0, 0, w, h * 0.7, { cols: ['mustard-300', 'cream-50', 'terracotta-300', 'mustard-500'], n: Math.round(w * h / 9000), sizes: [8, 12], seed: 33, attrs: ' data-l="conf"' });
  return { bg: bg, cast: [frame(0), frame(1)], fx: fx, gy: gy };
}

export function garbaWorld(w, h, o) {
  o = o || {};
  const gy = h * (o.gy || 0.6), k = o.k || Math.min(w / 520, gy / 384), cx = w * 0.5, S = o.s || 1.36 * k;
  let bg = rect(0, 0, w, h, 0, 'terracotta-500') + ringsSVG(cx, gy - 30 * k, [90 * k, 150 * k, 210 * k, 270 * k], 'mustard-300', 2) + haloSVG(cx, gy - 120 * k, 260 * k, 'mustard-500', 0.6);
  bg += bunting(-10, 34 * k, w + 10, 34 * k, 22 * k, Math.max(10, Math.round(w / 38)));
  bg += ell(cx, (o.cy || gy) + 6 * k, (o.rx || 220 * k) + 20 * k, (o.ry || 26 * k) + 10 * k, 'terracotta-700', 'opacity:.5');
  bg += '<g class="rb-twinkle">' + pixels(cx - 160 * k, gy - 260 * k, 320 * k, 160 * k, { cols: ['mustard-300', 'mustard-500', 'cream-50'], n: 12, sizes: [8, 12], seed: 9 }) + '</g>';
  const cast = o.cast || ['dancer', 'fresher', 'senior', 'muse', 'gamer', 'lens'];
  /* each dancer: two frames, facing right and left, with dandiya */
  const dancers = cast.map(function (c) { const pz = (ROLE_POSES[c] || {}).garba || 'd-garba'; return [figure(c, { s: S, pose: pz, noPack: true, hold: 'dandiya' }), figure(c, { s: S, pose: pz, noPack: true, hold: 'dandiya', facing: -1 })]; });
  return { bg: bg, dancers: dancers, cast: cast, gy: gy, cx: cx };
}

/* lay dancers on an ellipse at angle t (radians); returns [{i, x, y, s, front}] sorted back to front */
export function garbaRing(n: number, t: number, cx: number, cy: number, rx: number, ry: number) {
  const out: Array<{ i: number; x: number; y: number; s: number; dir: number }> = [];
  for (let i = 0; i < n; i++) { const a = t + i * Math.PI * 2 / n, sn = Math.sin(a); out.push({ i: i, x: cx + Math.cos(a) * rx, y: cy + sn * ry, s: 0.8 + 0.2 * (sn + 1) / 2, dir: Math.cos(a + Math.PI / 2) > 0 ? 0 : 1 }); }
  return out.sort(function (a, b) { return a.y - b.y; });
}

export function eventArt(kind, w, h, opt) {
  w = w || 520; h = h || 640;
  let gyF = (opt && opt.gy) || 0.6, k = Math.min(w / 520, h * gyF / 384), out = '', gy = h * gyF;
  const live = !!(opt && opt.live);
  if (kind === 'party') { const pw = partyWorld(w, h, { gy: Math.max(gyF, 0.6), live: live }); out += pw.bg + pw.cast[0] + pw.fx; }
  else if (kind === 'garba' && live) {
    /* live: the three dancers circle the ring, striking dandiya on the beat */
    const gl = garbaWorld(w, h, { gy: gyF, cast: ['dancer', 'fresher', 'senior'] }), gS = 1.36 * k;
    out += gl.bg + '<g data-ring="1">' + ['dancer', 'fresher', 'senior'].map(function (c, i) { const pz = (ROLE_POSES[c] || {}).garba || 'd-garba';
      return '<g data-loop="garba" data-pa="' + pz + '" data-pb="' + pz + '|mirror" data-i="' + i + '" data-n="3" data-cx="' + nf(gl.cx) + '" data-cy="' + nf(gy + 6) + '" data-rx="' + nf(120 * k) + '" data-ry="' + nf(12 * k) + '" data-s="' + nf(gS) + '">' + puppetSVG('cp' + uid(), c, { views: ['three', 'front'], s: gS, bare: false }) + '</g>'; }).join('') + '</g>';
    out += prop('dandiya', { x: w * 0.88, y: 150 * k, s: 0.55 * k, r: 12 });
  }
  else if (kind === 'garba') {
    const gw = garbaWorld(w, h, { gy: gyF });
    out += gw.bg + garbaRing(3, 0.35, gw.cx, gy + 6, 120 * k, 12 * k).map(function (d) { return '<g transform="translate(' + nf(d.x) + ',' + nf(d.y) + ') scale(' + nf(d.s) + ')">' + gw.dancers[d.i][d.dir] + '</g>'; }).join('');
    out += prop('dandiya', { x: w * 0.88, y: 150 * k, s: 0.55 * k, r: 12 });
  } else if (kind === 'mystery') {
    out += rect(0, 0, w, h, 0, 'forest-700') + ringsSVG(w * 0.5, gy - 130 * k, [80 * k, 140 * k, 200 * k], 'forest-400', 1.2);
    out += '<text x="' + w * 0.5 + '" y="' + (gy - 40 * k) + '" text-anchor="middle" style="font-family:var(--font-sans,Arial);font-weight:700;font-size:' + 260 * k + 'px;letter-spacing:-.06em;fill:none;stroke:' + col('mustard-300') + ';stroke-width:2">?</text>';
    out += rect(0, gy, w, h - gy, 0, 'forest-800');
    out += figure('stranger', { x: w * 0.3, y: gy + 4, s: 1.2 * k, pose: 'stand-back', mono: 'stranger-dark' }) + figure('stranger2', { x: w * 0.72, y: gy + 4, s: 1.2 * k, pose: 'stand-back', mono: 'stranger-dark' });
    out += star4(w * 0.2, 120 * k, 8 * k, 'mustard-300') + star4(w * 0.8, 90 * k, 6 * k, 'cream-50');
  } else if (kind === 'sports') {
    /* Teaser: abstract field markings and two silhouettes. No specific sport is implied. */
    const top = gy - 150 * k, line = 'stroke="' + col('cream-50') + '" stroke-opacity=".55" stroke-width="' + nf(2 * k) + '" fill="none"';
    out += rect(0, 0, w, h, 0, 'forest-700') + haloSVG(w * 0.5, top - 20 * k, 240 * k, 'mustard-500', 0.45);
    out += '<path d="M' + nf(w * 0.22) + ',' + nf(top) + 'L' + nf(w * 0.78) + ',' + nf(top) + 'L' + nf(w * 0.96) + ',' + nf(gy) + 'L' + nf(w * 0.04) + ',' + nf(gy) + 'Z" fill="' + col('forest-600') + '" fill-opacity=".55"/>';
    out += '<path d="M' + nf(w * 0.22) + ',' + nf(top) + 'L' + nf(w * 0.78) + ',' + nf(top) + 'L' + nf(w * 0.96) + ',' + nf(gy) + 'L' + nf(w * 0.04) + ',' + nf(gy) + 'ZM' + nf(w * 0.5) + ',' + nf(top) + 'V' + nf(gy) + '" ' + line + '/>';
    out += '<ellipse cx="' + nf(w * 0.5) + '" cy="' + nf(gy - 68 * k) + '" rx="' + nf(78 * k) + '" ry="' + nf(24 * k) + '" ' + line + '/>';
    out += '<path d="M' + nf(w * 0.14) + ',' + nf(top - 60 * k) + 'q' + nf(90 * k) + ',' + nf(-70 * k) + ' ' + nf(190 * k) + ',' + nf(-10 * k) + 'M' + nf(w * 0.62) + ',' + nf(top - 90 * k) + 'q' + nf(80 * k) + ',' + nf(-50 * k) + ' ' + nf(160 * k) + ',' + nf(10 * k) + '" stroke="' + col('mustard-300') + '" stroke-width="' + nf(2 * k) + '" stroke-dasharray="' + nf(10 * k) + ' ' + nf(8 * k) + '" fill="none" stroke-linecap="round"/>';
    out += rect(0, gy, w, h - gy, 0, 'forest-800');
    out += figure('stranger', { x: w * 0.34, y: gy + 4, s: 1.15 * k, pose: 'stand-back', mono: 'stranger-dark' }) + figure('stranger2', { x: w * 0.66, y: gy + 4, s: 1.15 * k, pose: 'stand-back', mono: 'stranger-dark' });
    out += star4(w * 0.18, 110 * k, 8 * k, 'mustard-300') + star4(w * 0.84, 84 * k, 6 * k, 'cream-50');
  } else if (kind === 'jam') {
    out += rect(0, 0, w, h, 0, 'forest-800') + prop('light', { x: w * 0.18, y: 90 * k, s: 1.2 * k, r: 18 }) + haloSVG(w * 0.5, gy - 120 * k, 260 * k, 'mustard-500', 0.5);
    out += rect(0, gy, w, h - gy, 0, 'forest-900') + rect(w * 0.12, gy - 16 * k, w * 0.76, 18 * k, 4, 'terracotta-500');
    out += figure('muse', { x: w * 0.42, y: gy - 14 * k, s: 1.36 * k, pose: 'm-play' }) + prop('mic', { x: w * 0.74, y: gy - 70 * k, s: 0.9 * k });
  } else if (kind === 'esports') {
    out += rect(0, 0, w, h, 0, 'forest-900') + rect(w * 0.14, 70 * k, w * 0.72, 190 * k, 14 * k, 'forest-600') + rect(w * 0.17, 82 * k, w * 0.66, 166 * k, 10 * k, 'cloth-sage') +
      star4(w * 0.5, 165 * k, 30 * k, 'mustard-300') + rect(w * 0.46, 260 * k, w * 0.08, 30 * k, 0, 'forest-600');
    out += rect(0, gy, w, h - gy, 0, 'forest-800');
    out += figure('gamer', { x: w * 0.36, y: gy + 4, s: 1.36 * k, pose: 'g-phone' }) + figure('fresher', { x: w * 0.66, y: gy + 4, s: 1.32 * k, pose: 'cheer', noPack: true });
  } else if (kind === 'culture') {
    out += rect(0, 0, w, h, 0, 'mustard-500') + haloSVG(w * 0.5, gy - 140 * k, 240 * k, 'cream-50', 0.7) + rect(0, gy, w, h - gy, 0, 'terracotta-500');
    out += figure('dancer', { x: w * 0.5, y: gy + 4, s: 1.5 * k, pose: 'd-twirl' });
  } else if (kind === 'connect') {
    out += rect(0, 0, w, h, 0, 'forest-800') + haloSVG(w * 0.5, gy - 130 * k, 240 * k, 'mustard-500', 0.55) + rect(0, gy, w, h - gy, 0, 'forest-900');
    out += figure('fresher', { x: w * 0.36, y: gy + 4, s: 1.36 * k, pose: 'f-arc-3' }) + figure('muse', { x: w * 0.66, y: gy + 4, s: 1.36 * k, pose: 'm-laugh', facing: -1 });
  } else if (kind === 'gang') {
    out += rect(0, 0, w, h, 0, 'cream-100') + haloSVG(w * 0.5, gy - 130 * k, 240 * k, 'terracotta-300', 0.6) + rect(0, gy, w, h - gy, 0, 'cream-200');
    out += figure('senior', { x: w * 0.3, y: gy + 4, s: 1.36 * k, pose: 's-arm-around' }) + figure('fresher', { x: w * 0.44, y: gy + 4, s: 1.36 * k, pose: 'f-pose', noPack: true }) + figure('lens', { x: w * 0.76, y: gy + 4, s: 1.3 * k, pose: 'p-shoot', facing: -1 });
  }
  return svgDoc('0 0 ' + w + ' ' + h, out, ' preserveAspectRatio="xMidYMid slice" class="rb-ecard-svg"');
}

export function selfieArt(w, h) {
  let out = rect(0, 0, w, h, 0, 'mustard-300') + haloSVG(w * 0.5, h * 0.42, w * 0.6, 'cream-50', 0.8);
  out += figure('senior', { x: w * 0.22, y: h + 120, s: 2.1, pose: 's-arm-around', face: 'grin' }) + figure('muse', { x: w * 0.8, y: h + 130, s: 2.1, pose: 'm-laugh', facing: -1 }) +
    figure('fresher', { x: w * 0.5, y: h + 96, s: 2.2, pose: 'f-pose', noPack: true });
  return svgDoc('0 0 ' + w + ' ' + h, out, ' preserveAspectRatio="xMidYMid slice" class="rb-media-svg"');
}
