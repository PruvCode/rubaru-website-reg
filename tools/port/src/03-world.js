/* ── 03 world: props, campus pieces, backdrops ──────────────────────────────────
   Props are drawn in a 100x100 box centred on (0,0). Campus pieces take a base line. */
const PROPS = {
  guitar: function () {
    return grp('translate(4,8) rotate(24) scale(0.8)', rect(-3.4, -62, 6.8, 48, 2, 'forest-800') + rect(-5.6, -74, 11.2, 14, 3.4, 'forest-900') +
      circ(-7, -70, 1.6, 'mustard-300') + circ(7, -70, 1.6, 'mustard-300') + circ(-7, -64, 1.6, 'mustard-300') + circ(7, -64, 1.6, 'mustard-300') +
      circ(0, -6, 15.4, 'terracotta-500') + circ(0, 14, 19.4, 'terracotta-500') + circ(0, 2, 6.4, 'forest-900') + rect(-8, 20, 16, 4, 2, 'forest-900') +
      path('M-19.4,14A19.4,19.4 0 0 0 19.4,14Z', 'shade') + pline([[-1.2, -60], [-1.2, 22]], 'cream-100', 0.8, 'opacity:.7') + pline([[1.2, -60], [1.2, 22]], 'cream-100', 0.8, 'opacity:.7'));
  },
  controller: function () {
    return grp('scale(1.9)', path('M-15,-6C-9,-9.4 9,-9.4 15,-6C19.6,-2.4 21,8 15.6,9.6C11,10.6 9,5 6,4L-6,4C-9,5 -11,10.6 -15.6,9.6C-21,8 -19.6,-2.4 -15,-6Z', 'cloth-charcoal') +
      path('M-15.6,9.6C-21,8 -19.6,-2.4 -15,-6C-12,-7.6 -6,-8.6 0,-8.8L0,4L-6,4C-9,5 -11,10.6 -15.6,9.6Z', 'shade', 'opacity:.0') +
      circ(9.4, -2.6, 1.9, 'terracotta-500') + circ(13, 0.4, 1.9, 'mustard-500') + circ(5.8, 0.4, 1.9, 'cream-200') + circ(9.4, 3.4, 1.9, 'forest-400') +
      rect(-13.6, -1.4, 8, 2.8, 1.2, 'cream-200') + rect(-11, -4, 2.8, 8, 1.2, 'cream-200') + rect(-3, -5, 6, 2, 1, 'forest-600'));
  },
  camera: function () {
    return rect(-34, -20, 68, 44, 10, 'cloth-charcoal') + rect(-24, -28, 20, 10, 4, 'cloth-charcoal') + rect(-34, -6, 68, 6, 0, 'forest-600') +
      circ(4, 2, 18, 'cream-100') + circ(4, 2, 13, 'forest-900') + circ(4, 2, 7, 'forest-600') + circ(0, -2, 2.6, 'cream-50') +
      rect(18, -16, 10, 6, 2, 'mustard-500') + rect(-30, -16, 8, 4, 2, 'terracotta-500');
  },
  dandiya: function () {
    const stick = function (r) {
      return grp('rotate(' + r + ')', rect(-3.4, -46, 6.8, 86, 3.4, 'terracotta-500') + rect(-3.4, -36, 6.8, 7, 0, 'mustard-500') + rect(-3.4, -20, 6.8, 7, 0, 'cream-50') +
        rect(-3.4, -4, 6.8, 7, 0, 'mustard-500') + rect(-3.4, 12, 6.8, 7, 0, 'cream-50') + rect(-3.4, 28, 6.8, 7, 0, 'mustard-500') +
        pline([[0, 40], [-4, 50]], 'mustard-500', 2) + pline([[0, 40], [4, 50]], 'terracotta-500', 2));
    };
    return stick(-24) + stick(24) + star4(0, -40, 7, 'mustard-500');
  },
  mic: function () {
    return grp('rotate(-18)', rect(-6, -6, 12, 52, 5, 'cloth-charcoal') + rect(-8, -10, 16, 8, 3, 'forest-600') +
      circ(0, -26, 17, 'forest-400') + circ(0, -26, 17, 'cloth-charcoal', 'opacity:.25') +
      pline([[-11, -33], [11, -33]], 'cloth-charcoal', 1.6) + pline([[-15, -26], [15, -26]], 'cloth-charcoal', 1.6) + pline([[-11, -19], [11, -19]], 'cloth-charcoal', 1.6) +
      pline([[0, -42], [0, -10]], 'cloth-charcoal', 1.6) + rect(-4, 22, 8, 3, 1, 'mustard-500')) +
      path('M8,40C20,46 30,40 36,46', 'none') + pline([[10, 42], [18, 48], [30, 44], [38, 50]], 'cloth-charcoal', 2.4);
  },
  ticket: function () {
    return grp('rotate(-10)', path('M-44,-24H44V-8A8,8 0 0 0 44,8V24H-44V8A8,8 0 0 0 -44,-8Z', 'mustard-500') +
      pline([[18, -20], [18, 20]], 'forest-950', 1.6, 'stroke-dasharray:3 4;opacity:.55') + star4(31, 0, 7.6, 'forest-950') +
      rect(-34, -12, 40, 5, 2.4, 'forest-950', 'opacity:.85') + rect(-34, -2, 28, 3.6, 1.8, 'forest-950', 'opacity:.5') + rect(-34, 6, 34, 3.6, 1.8, 'forest-950', 'opacity:.5'));
  },
  ball: function () {
    return circ(0, 0, 30, 'terracotta-500') + path('M-30,0A30,30 0 0 0 30,0A30,30 0 0 1 -30,0Z', 'shade') +
      '<path d="M-10,-28.4C-2,-10 -2,10 -10,28.4"' + ST('cream-50', 1.8) + '/>' + '<path d="M-4,-29.6C4,-10 4,10 -4,29.6"' + ST('cream-50', 1.8) + '/>' +
      [-20, -12, -4, 4, 12, 20].map(function (y) { return pline([[-10 + Math.abs(y) * 0.05, y], [-4 + Math.abs(y) * 0.05, y - 2]], 'cream-50', 1.2); }).join('') + circ(-12, -14, 5, 'cream-50', 'opacity:.25');
  },
  light: function () {
    return path('M8,-6L60,52L-36,52Z', 'mustard-300', 'opacity:.35') + grp('rotate(-32)', pline([[-20, 6], [-20, 24], [20, 24], [20, 6]], 'forest-800', 4) +
      rect(-16, -20, 32, 30, 7, 'forest-800') + rect(-13, 6, 26, 6, 3, 'mustard-300') + rect(-16, -20, 8, 30, 0, 'shade') + rect(-6, -26, 12, 7, 2, 'forest-600')) + rect(-4, 22, 8, 22, 2, 'forest-800') + rect(-16, 42, 32, 5, 2.4, 'forest-800');
  },
  disco: function () {
    let out = circ(0, 0, 30, 'forest-200');
    for (let i = -2; i <= 2; i++) out += '<path d="M' + (i * 12) + ',-30Q' + (i * 16) + ',0 ' + (i * 12) + ',30"' + ST('forest-400', 1.2) + '/>';
    for (let j = -2; j <= 2; j++) out += pline([[-Math.sqrt(900 - j * 12 * j * 12) || 0, j * 12], [Math.sqrt(900 - j * 12 * j * 12) || 0, j * 12]], 'forest-400', 1.2);
    return pline([[0, -60], [0, -30]], 'forest-800', 2) + out + circ(-10, -10, 7, 'cream-50', 'opacity:.8') + star4(18, -16, 6, 'mustard-300') + star4(-22, 16, 4, 'cream-50');
  },
  backpack: function () {
    return rect(-24, -30, 48, 62, 14, 'forest-800') + pline([[-9, -30], [-8, -40], [8, -40], [9, -30]], 'forest-800', 4.4) +
      rect(-17, 2, 34, 24, 8, 'forest-700') + pline([[-12, 2], [12, 2]], 'mustard-500', 2) + star4(0, -14, 6, 'mustard-500') + rect(14, 10, 5, 11, 2.4, 'terracotta-500') + rect(-24, -30, 9, 62, 0, 'shade');
  },
  coffee: function () {
    return path('M-16,-16H16L12,22H-12Z', 'cream-50') + rect(-18, -22, 36, 7, 3, 'forest-800') + rect(-15, -2, 30, 10, 0, 'terracotta-500');
  },
  star: function () { return star4(0, 0, 30, 'mustard-500'); }
};
function prop(name, opts) {
  opts = opts || {};
  const f = PROPS[name]; if (!f) return '';
  return grp('translate(' + nf(opts.x || 0) + ',' + nf(opts.y || 0) + ') scale(' + nf((opts.s || 1) * 100) / 100 + ')' + (opts.r ? ' rotate(' + opts.r + ')' : ''), f(), ' class="rb-prop rb-prop-' + name + '"');
}
function propSVG(name, size) {
  const s = size || 120;
  return svgDoc('-60 -60 120 120', prop(name), ' width="' + s + '" height="' + s + '" class="rb-svg"');
}

/* string lights along a sagging line */
function stringLights(x1, y1, x2, y2, sag, n) {
  let out = '<path d="M' + x1 + ',' + y1 + 'Q' + ((x1 + x2) / 2) + ',' + (Math.max(y1, y2) + sag * 2) + ' ' + x2 + ',' + y2 + '"' + ST('forest-950', 1.4, 'opacity:.6') + '/>';
  const cols = ['mustard-300', 'cream-50', 'terracotta-300'];
  for (let i = 1; i < n; i++) {
    const t = i / n, x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    out += circ(x, y + 5, 4.2, cols[i % 3]);
  }
  return out;
}
/* festive bunting (toran) */
function bunting(x1, y1, x2, y2, sag, n) {
  let out = '<path d="M' + x1 + ',' + y1 + 'Q' + ((x1 + x2) / 2) + ',' + (Math.max(y1, y2) + sag * 2) + ' ' + x2 + ',' + y2 + '"' + ST('forest-950', 1.4, 'opacity:.6') + '/>';
  const cols = ['terracotta-500', 'mustard-500', 'cream-50'];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    out += path('M' + nf(x - 9) + ',' + nf(y) + 'L' + nf(x + 9) + ',' + nf(y) + 'L' + nf(x) + ',' + nf(y + 18) + 'Z', cols[i % 3]);
  }
  return out;
}

/* ── campus pieces ── */
/* ── the 2.5D environment kit ─────────────────────────────────────────────────────────
   Same flat, Swiss-clean language as the cast, finished the same way: a base tone, a cel shade on the side away from
   the light, a thin lit edge, and a contact shadow that grounds every object. The sun sits behind the campus (the halo),
   so shadows fall toward the viewer and lean away from it (o.sunX). */
function celShadow(x0, x1, base, len, lean, op) {
  return path('M' + nf(x0) + ',' + nf(base) + 'L' + nf(x1) + ',' + nf(base) + 'L' + nf(x1 + lean) + ',' + nf(base + len) + 'L' + nf(x0 + lean * 0.6) + ',' + nf(base + len) + 'Z', 'shade', 'opacity:' + (op == null ? 0.55 : op));
}
function building(x, base, w, h, o) {
  o = o || {};
  const face = o.face || 'forest-100', side = o.side || 'forest-200', win = o.win || 'cream-50', d = o.depth == null ? 26 : o.depth, m = CFG.mono;
  let lean = o.sunX == null ? h * 0.14 : clamp((x + w / 2 - o.sunX) * 0.12, -h * 0.3, h * 0.3), out = '';
  if (!m && o.shadow !== false) out += celShadow(x, x + w + d, base, Math.min(h * 0.16, 30), lean, 0.5);
  out += path('M' + (x + w) + ',' + (base - h) + 'L' + (x + w + d) + ',' + (base - h - d * 0.45) + 'L' + (x + w + d) + ',' + (base - d * 0.45) + 'L' + (x + w) + ',' + base + 'Z', side);
  if (!m) out += path('M' + (x + w) + ',' + (base - h) + 'L' + (x + w + d) + ',' + (base - h - d * 0.45) + 'L' + (x + w + d) + ',' + (base - h - d * 0.45 + h * 0.35) + 'L' + (x + w) + ',' + (base - h + h * 0.35) + 'Z', 'cream-50', 'opacity:.08');
  out += path('M' + x + ',' + (base - h) + 'L' + (x + d) + ',' + (base - h - d * 0.45) + 'L' + (x + w + d) + ',' + (base - h - d * 0.45) + 'L' + (x + w) + ',' + (base - h) + 'Z', o.roof || 'cream-50');
  out += rect(x, base - h, w, h, 0, face);
  if (!m) out += rect(x, base - h, w, 5, 0, 'shade', 'opacity:.6') + rect(x, base - 7, w, 7, 0, 'shade', 'opacity:.45') + rect(x, base - h, 2.5, h, 0, 'cream-50', 'opacity:.35');
  const cols = o.cols || Math.max(2, Math.round(w / 34)), rows = o.rows || Math.max(2, Math.round(h / 40));
  const gx = w / cols, gy = (h - 20) / rows, ww = gx * 0.44, wh = gy * 0.5;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const wx = x + i * gx + gx * 0.28, wy = base - h + 14 + j * gy;
    out += rect(wx, wy, ww, wh, 2, win, o.winOp ? 'opacity:' + o.winOp : '');
    if (!m && ww > 6) out += rect(wx, wy, ww, Math.max(1.5, wh * 0.22), 1, 'shade', 'opacity:.5') + rect(wx - 1, wy + wh, ww + 2, 2, 1, 'shade', 'opacity:.35');
  }
  if (o.band) out += rect(x, base - h + o.band, w, 6, 0, o.bandCol || 'mustard-500') + (m ? '' : rect(x, base - h + o.band + 6, w, 2, 0, 'shade'));
  if (!m && w > 180 && o.door !== false) { const dw = Math.min(46, w * 0.16), dx = x + w * 0.5 - dw / 2; out += rect(dx, base - Math.min(56, h * 0.3), dw, Math.min(56, h * 0.3), 3, o.doorCol || 'forest-700') + rect(dx + dw / 2 - 0.6, base - Math.min(56, h * 0.3) + 4, 1.2, Math.min(56, h * 0.3) - 4, 0, 'shade'); }
  return grp('', out, ' class="rb-building"');
}
/* a cel-shaded canopy: circles in the base tone, the same circles nudged down-right in the shade (clipped to the canopy), lit tops */
function celBlob(circles, a, b, o) {
  o = o || {};
  let id = uid('cb'), m = CFG.mono, out = '';
  const shape = circles.map(function (c) { return circ(c[0], c[1], c[2], c[3] || a); }).join('');
  if (m) return shape;
  const clip = '<clipPath id="' + id + '">' + circles.map(function (c) { return '<circle cx="' + nf(c[0]) + '" cy="' + nf(c[1]) + '" r="' + nf(c[2]) + '"/>'; }).join('') + '</clipPath>';
  out += '<defs>' + clip + '</defs>' + shape;
  out += '<g clip-path="url(#' + id + ')">' + circles.map(function (c) { return circ(c[0] + c[2] * 0.42, c[1] + c[2] * 0.5, c[2], 'shade'); }).join('') +
    circles.map(function (c) { return circ(c[0] - c[2] * 0.38, c[1] - c[2] * 0.46, c[2] * 0.55, 'cream-50', 'opacity:' + (o.hi || 0.12)); }).join('') + '</g>';
  return out;
}
function tree(x, base, s, o) {
  o = o || {};
  const a = o.leaf || 'forest-600', b = o.leaf2 || 'forest-400', t = o.trunk || 'forest-900', m = CFG.mono;
  let out = (m || o.shadow === false ? '' : ell(10, 1, 34, 6, 'shade', 'opacity:.7')) + rect(-4, -46, 8, 46, 3, t) + (m ? '' : rect(0.5, -46, 3.5, 46, 1.5, 'shade'));
  out += celBlob([[-14, -62, 22, a], [12, -72, 26, b], [-2, -92, 22, a], [14, -56, 14, a]], a, b);
  if (o.px) out += pixelEdge(10, -78, 30, { cols: [a, b], n: 8, from: -95, to: 10, sizes: [6, 8, 12], spread: 16, seed: o.px });
  return grp('translate(' + nf(x) + ',' + nf(base) + ') scale(' + nf(s || 1) + ')', out, ' class="rb-tree"');
}
/* bushes are reactive: data-bush carries their x, so a world can rustle the ones a walker brushes past */
function bush(x, base, s, c) {
  const col = c || 'forest-600', m = CFG.mono;
  const inner = (m ? '' : ell(4, 0, 30, 4.5, 'shade', 'opacity:.6')) + celBlob([[-12, -10, 13, col], [10, -12, 15, col], [0, -18, 11, col]], col, col, { hi: 0.16 });
  return '<g transform="translate(' + nf(x) + ',' + nf(base) + ') scale(' + nf(s || 1) + ')"><g data-bush="' + nf(x) + '">' + inner + '</g></g>';
}
function lamp(x, base, h, c) { return rect(x - 2, base - h, 4, h, 2, c || 'forest-800') + rect(x - 10, base - h - 6, 20, 8, 4, c || 'forest-800') + rect(x - 7, base - h + 1, 14, 3, 1.5, 'mustard-300'); }

/* the abstract IIIT Kalyani gate: two pillars and a beam with a sign. Returns parts so scenes can split it. */
function gateParts(cx, base, w, h, o) {
  o = o || {};
  const pw = o.pillar || 44, beamH = o.beam || 40, c = o.col || 'forest-800', c2 = o.shadeCol || 'forest-900';
  const lx = cx - w / 2, rx = cx + w / 2 - pw;
  function pillar(x, mirror) {
    return rect(x - 6, base - h - 10, pw + 12, 18, 3, c2) + rect(x, base - h, pw, h, 0, c) + rect(mirror ? x : x + pw - 12, base - h, 12, h, 0, 'shade') +
      rect(x - 6, base - 18, pw + 12, 18, 2, c2) + rect(x + pw / 2 - 2, base - h + 30, 4, h - 70, 2, 'forest-600');
  }
  const sign = (o.label === false) ? '' : '<text x="' + cx + '" y="' + (base - h + beamH / 2 + 6) + '" text-anchor="middle" style="font-family:var(--font-sans,Arial,sans-serif);font-weight:700;font-size:' + (o.labelSize || 15) + 'px;letter-spacing:.32em;fill:' + col('cream-50') + '">' + esc(o.label || 'IIIT KALYANI') + '</text>';
  const beamL = rect(lx - 10, base - h - 4, w / 2 + 10, beamH, 0, c) + rect(lx - 10, base - h - 4 + beamH - 8, w / 2 + 10, 8, 0, 'shade');
  const beamR = rect(cx, base - h - 4, w / 2 + 10, beamH, 0, c) + rect(cx, base - h - 4 + beamH - 8, w / 2 + 10, 8, 0, 'shade');
  return {
    left: pillar(lx, false) + beamL,
    right: pillar(rx, true) + beamR,
    sign: sign + star4(lx + 28, base - h + beamH / 2 - 4, 7, 'mustard-500') + star4(rx + pw - 28 + 10, base - h + beamH / 2 - 4, 7, 'mustard-500')
  };
}

/* ── backdrops (HTML) ── */
function haloSVG(cx, cy, r, c, op) {
  const id = uid('halo');
  return '<defs><radialGradient id="' + id + '"><stop offset="0" style="stop-color:' + col(c) + ';stop-opacity:' + (op == null ? 1 : op) + '"/><stop offset=".55" style="stop-color:' + col(c) + ';stop-opacity:' + ((op == null ? 1 : op) * 0.55) + '"/><stop offset="1" style="stop-color:' + col(c) + ';stop-opacity:0"/></radialGradient></defs>' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#' + id + ')"/>';
}
function discSVG(cx, cy, r, c, extra) { return circ(cx, cy, r, c, extra); }
function ringsSVG(cx, cy, radii, c, w) {
  return radii.map(function (r) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"' + ST(c || 'line', w || 1) + '/>'; }).join('');
}

/* ── pixel accents (the brand file's "pixelated vector accent") ──────────────────
   Small squares of 8 / 12 / 16 / 24px, snapped to a 4px grid, never more than 5–10% of a frame.
   Uses: canopy edges breaking up, fragments on a halo rim, trails behind motion, blocky scene dissolves, card hover accents. */
function rng(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function pixels(x, y, w, h, o) {
  o = o || {};
  let r = rng(o.seed || 7), n = o.n || 14, sizes = o.sizes || [8, 12, 16, 24], cols = o.cols || ['mustard-500'], g = o.grid || 8, out = '';
  for (let i = 0; i < n; i++) {
    const s = sizes[Math.floor(r() * sizes.length)], px = x + Math.floor(r() * w / g) * g, py = y + Math.floor(r() * h / g) * g;
    out += rect(px, py, s, s, 0, cols[Math.floor(r() * cols.length)], o.op ? 'opacity:' + (o.op * (0.55 + r() * 0.45)).toFixed(2) : '');
  }
  return grp('', out, ' class="rb-px"' + (o.attrs || ''));
}
function pixelEdge(cx, cy, radius, o) {
  o = o || {};
  let r = rng(o.seed || 3), n = o.n || 10, sizes = o.sizes || [8, 12, 16], cols = o.cols || ['forest-600'], from = o.from == null ? -60 : o.from, to = o.to == null ? 60 : o.to, sp = o.spread || 28, out = '';
  for (let i = 0; i < n; i++) {
    const a = rad(from + r() * (to - from)), d = radius + (r() * 0.9 - 0.15) * sp, s = sizes[Math.floor(r() * sizes.length)];
    const px = Math.round((cx + Math.cos(a) * d) / 4) * 4, py = Math.round((cy + Math.sin(a) * d) / 4) * 4;
    out += rect(px - s / 2, py - s / 2, s, s, 0, cols[Math.floor(r() * cols.length)], o.op ? 'opacity:' + o.op : '');
  }
  return grp('', out, ' class="rb-px"' + (o.attrs || ''));
}
function pixelDissolve(w, h, cell, colTok, seed) {
  let r = rng(seed || 11), out = '';
  for (let y = 0; y < h; y += cell) for (let x = 0; x < w; x += cell) {
    out += '<rect x="' + x + '" y="' + y + '" width="' + (cell + 0.5) + '" height="' + (cell + 0.5) + '" data-t="' + (r() * 0.85 + ((y / h) * 0.15)).toFixed(3) + '" style="fill:' + col(colTok) + ';opacity:0"/>';
  }
  return out;
}
function setDissolve(root, sel, p) {
  const host = root.querySelector(sel); if (!host) return;
  if (host.__p === p) return; host.__p = p;
  const rs = host.querySelectorAll('rect[data-t]');
  for (let i = 0; i < rs.length; i++) rs[i].style.opacity = (+rs[i].getAttribute('data-t') < p ? 1 : 0);
}
