/* ── 05 stage: helpers shared by the four worlds ─────────────────────────────────────
   A world = { name, theme, len (relative length, used for docs), w, h (artboard), html, update(root, p) }.
   update(root, p) is a pure function of p (0…1): the same p always draws the same frame. The director
   (08-director.js) never ties p to scroll position. It plays p between stable stops over TIME, after one
   gesture. The homepage is FOUR worlds on ONE stage (Gate → Quad → Fest ground → Steps); the last frame of
   each world matches the first frame of the next, so nothing ever cuts.
   Layers follow the depth tokens: sky → world → crowd → type → hero → fg → ui → top.
   Every motion is translate / scale / rotate / opacity / clip; characters change pose by swapping frames. */
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
function lerp(a, b, t) { return a + (b - a) * t; }
function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function eo(t) { return 1 - Math.pow(1 - t, 3); }
function $l(root, n) { return root.querySelector('[data-l="' + n + '"]'); }
function $all(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
function setT(el, o) {
  if (!el) return;
  let t = '';
  if (o.x || o.y) t += 'translate3d(' + nf(o.x || 0) + 'px,' + nf(o.y || 0) + 'px,0) ';
  if (o.s != null && o.s !== 1) t += 'scale(' + (Math.round(o.s * 1000) / 1000) + ') ';
  if (o.r) t += 'rotate(' + nf(o.r) + 'deg) ';
  el.style.transform = t || 'none';
  if (o.o != null) el.style.opacity = Math.round(o.o * 1000) / 1000;
  if (o.clip != null) el.style.clipPath = o.clip;
}
function L(name, depth, inner, style) {
  return '<div class="rb-layer rb-l-' + depth + '" data-l="' + name + '"' + (style ? ' style="' + style + '"' : '') + '>' + inner + '</div>';
}
function svgL(w, h, inner) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true">' + inner + '</svg>'; }
function gridLines(w, m) {
  let margin = m ? 20 : 80, cols = m ? 4 : 12, gut = m ? 16 : 24, cw = (w - margin * 2 - gut * (cols - 1)) / cols, out = '';
  for (let i = 0; i <= cols; i++) out += '<i style="left:' + nf(margin + i * (cw + gut) - (i === cols ? gut : 0)) + 'px"></i>';
  return '<div class="rb-grid" aria-hidden="true">' + out + '</div>';
}
function typeBlock(lines, cls, style, attrs) {
  return '<h2 class="rb-type ' + cls + '"' + (style ? ' style="' + style + '"' : '') + (attrs || '') + '>' + lines.map(function (l, i) { return '<span class="rb-line"><span data-line="' + i + '">' + l + '</span></span>'; }).join('') + '</h2>';
}
function revealLines(root, sel, p, a, b, stagger) {
  const els = $all(root, sel + ' [data-line]');
  els.forEach(function (el, i) {
    const t = eo(seg(p, a + i * (stagger || 0.06), b + i * (stagger || 0.06)));
    el.style.transform = 'translate3d(0,' + nf((1 - t) * 110) + '%,0)';
  });
}
function abs(x, y, inner, extra) { return '<div class="rb-abs" style="left:' + x + 'px;top:' + y + 'px;' + (extra || '') + '">' + inner + '</div>'; }
function blob(x, y, r, c, op) { return '<div class="rb-blob" style="left:' + (x - r) + 'px;top:' + (y - r) + 'px;width:' + 2 * r + 'px;height:' + 2 * r + 'px;background:' + col(c) + ';opacity:' + (op == null ? 0.5 : op) + '"></div>'; }
/* flip-book: several pre-rendered frames of one figure, one visible at a time */
function flip(name, frames) { return '<g data-flip="' + name + '">' + frames.map(function (f, i) { return '<g data-f="' + i + '"' + (i ? ' style="display:none"' : '') + '>' + f + '</g>'; }).join('') + '</g>'; }
function setFlip(root, name, i) {
  const g = root.querySelector('[data-flip="' + name + '"]'); if (!g) return;
  const fr = g.children; for (let k = 0; k < fr.length; k++) fr[k].style.display = k === i ? '' : 'none';
}

/* quantise for the deliberately stepped pixel motion */
function stepQ(t, n) { return Math.floor(clamp(t, 0, 1) * n) / n; }
/* a pulse 0→1→0 inside [a, b] */
function bump(p, a, b) { const t = seg(p, a, b); return t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI); }
/* an actor: a positioned <g> holding a flip-book; move it with place() */
function actor(name, x, y, inner, extra) { return '<g data-a="' + name + '" transform="translate(' + nf(x) + ',' + nf(y) + ')"' + (extra || '') + '>' + inner + '</g>'; }
function place(root, name, x, y, s, o) {
  const g = root.querySelector('[data-a="' + name + '"]'); if (!g) return;
  g.setAttribute('transform', 'translate(' + nf(x) + ',' + nf(y) + ')' + (s != null && s !== 1 ? ' scale(' + (Math.round(s * 1000) / 1000) + ')' : ''));
  if (o != null) g.style.opacity = Math.round(o * 1000) / 1000;
}
/* flip-books for the cast */
function walkFlip(name, ch, o) {
  o = o || {};
  return flip(name, [0, 1, 2, 3].map(function (k) { return (o.shadow === false ? '' : footShadow(0, 0, 22 * (o.s || 1))) + figure(ch, { s: o.s || 1, facing: o.facing || 1, pose: walkPose(ch, k, { slump: o.slump, look: o.look }), pack: o.pack, noPack: o.noPack, mono: o.mono }); }));
}
function poseFlip(name, ch, poses, o) {
  o = o || {};
  return flip(name, poses.map(function (pz) {
    const q = typeof pz === 'object' && !pz.view && pz.pose ? pz : { pose: pz };
    return (o.shadow === false || q.shadow === false ? '' : footShadow(0, 0, 22 * (o.s || 1))) + figure(ch, Object.assign({ s: o.s || 1, facing: o.facing || 1, pack: o.pack, noPack: o.noPack, slump: o.slump }, q));
  }));
}
/* the cycle frame for a walker: one step per `step` of progress, offset per character.
   STAGE.rest is set by the director while it renders a settled stop: every walker resolves to a clean stride
   (pose B or D), so a stable frame reads as an illustration of walking, never a half pose caught in passing. */
const STAGE = { rest: false, clock: null, poseMs: 125, ambient: false, now: 0, resting: false };
/* While the director plays a transition it sets STAGE.clock (ms since the transition began), so walk cadence is
   time-based (one pose every 125 ms) whatever the speed of p. Static renders (cards, thumbnails) fall back to p. */
function cyc(t, step, off) { return STAGE.rest ? restStride(off) : STAGE.clock != null ? Math.floor(STAGE.clock / STAGE.poseMs + (off || 0)) % 4 : Math.floor(t / step + (off || 0)) % 4; }
/* at rest a walker holds a clean stride (B or D, alternating by its offset), never a passing or half pose */
function restStride(off) { return Math.round(off || 0) % 2 ? 3 : 1; }
/* the same for passers whose walk is keyed to a local 0…1 progress t (n poses across it) */
function stepF(t, n, off) { return STAGE.rest ? restStride(off) : STAGE.clock != null ? Math.floor(STAGE.clock / STAGE.poseMs + (off || 0)) % 4 : Math.floor(t * n) % 4; }
/* reveal text behind a passing object: visible right of x (in the text's own px) */
function wipeFrom(el, x) { if (el) el.style.clipPath = 'inset(-20% 0 -20% ' + nf(Math.max(0, x)) + 'px)'; }

/* ── shared environment pieces ── */
/* the campus at the gate (World A and World D share it, so Beat 13 can mirror Beat 01) */
function campus(m, o) {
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
function foliage(x, base, s, o) {
  o = o || {};
  const a = o.c || 'forest-600', b = o.c2 || 'forest-400';
  let out = ell(-40, -30, 70, 46, a) + ell(30, -46, 64, 54, b) + ell(90, -24, 60, 38, a) + ell(-10, -70, 46, 40, b) + ell(60, -90, 38, 34, a);
  out += pixelEdge(20, -70, 80, { cols: [a, b], n: 10, from: -120, to: 20, sizes: [8, 12, 16], spread: 26, seed: o.seed || 41 });
  return grp('translate(' + nf(x) + ',' + nf(base) + ') scale(' + nf(s || 1) + ')', out, ' class="rb-foliage"');
}
/* a broad stone step (Beat 13): top lip, face, lower step */
function stepsBand(x, y, w, h) {
  return rect(x, y, w, h, 0, 'cream-200') + rect(x, y, w, 10, 0, 'cream-50') + rect(x, y + 10, w, 6, 0, 'shade') + rect(x, y + h * 0.42, w, h, 0, 'cream-100') + rect(x, y + h * 0.42, w, 6, 0, 'cream-50') + rect(x, y + h * 0.42 + 6, w, 5, 0, 'shade');
}
/* a pixel cloud used when one object breaks apart and rebuilds as the next */
function pxCloud(cx, cy, r, cols, seed, n) {
  return pixels(cx - r, cy - r, 2 * r, 2 * r, { cols: cols, n: n || 26, sizes: [8, 12, 16, 24], seed: seed || 5 });
}
/* lamp post with a switchable glow (World B dusk) */
/* lamp post with a switchable glow (World B dusk): the head glows and throws a pool of light on the ground; data-lx lets the
   world switch the lamps on one after another, as the walkers pass them */
function lampLit(x, base, h) {
  const m = CFG.mono;
  return '<g class="rb-lamp" data-lx="' + nf(x) + '">' + (m ? '' : ell(x + 3, base + 1, 16, 3, 'shade', 'opacity:.7')) +
    '<g data-glow="1" style="opacity:0">' + haloSVG(x, base - h - 2, 70, 'mustard-300', 0.9) + ell(x, base + 2, 64, 9, 'mustard-300', 'opacity:.35') + ell(x, base + 2, 30, 4.5, 'mustard-300', 'opacity:.45') + '</g>' +
    rect(x - 2.5, base - h, 5, h, 2, 'forest-900') + (m ? '' : rect(x + 0.2, base - h, 2.3, h, 1.2, 'shade')) + rect(x - 5, base - 8, 10, 8, 2, 'forest-900') +
    rect(x - 11, base - h - 7, 22, 9, 4, 'forest-900') + (m ? '' : rect(x - 11, base - h - 7, 22, 2.6, 1.3, 'cream-50', 'opacity:.18')) + rect(x - 8, base - h + 1, 16, 3.5, 1.5, 'mustard-300') + '</g>';
}

/* ── the reactive environment ── (pure functions of p, like everything a world draws)
   bushes rustle as someone walks past them; lamps switch on one after another at dusk, in the order the walkers reach them */
function rustle(root, sel, walkers, shift, p) {
  const bs = root.__bushes || (root.__bushes = $all(root, sel || '[data-bush]').map(function (e) { return { el: e, x: +e.getAttribute('data-bush'), t: '' }; }));
  bs.forEach(function (b) {
    let sx = b.x - (shift || 0), k = 0;
    walkers.forEach(function (w) { if (w && w.walk) k += Math.exp(-Math.abs(w.x - sx) / 60); });
    const r = k > 0.02 ? 5 * Math.min(1, k) * Math.sin(p * 900 + b.x * 0.05) : 0, t = r ? 'rotate(' + nf(r) + ') skewX(' + nf(r * 0.6) + ')' : '';
    if (t !== b.t) { b.t = t; b.el.setAttribute('transform', t); }
  });
}
function lampsOn(root, p, t0, span, shift, W) {
  $all(root, '[data-lx]').forEach(function (l) {
    const g = l.querySelector('[data-glow]'); if (!g) return;
    const sx = clamp((+l.getAttribute('data-lx') - (shift || 0)) / W, 0, 1), a = seg(p, t0 + sx * span, t0 + sx * span + 0.014);
    g.style.opacity = a >= 1 ? 1 : a <= 0 ? 0 : [0.15, 0.7, 0.25, 0.9, 1][Math.floor(a * 5)];     /* a stepped flicker as it catches */
  });
}
/* the night sky shared by the end of World B and the start of World C (identical, so the hand-off is invisible) */
function nightSky(m) {
  const W = m ? 390 : 1440, H = m ? 844 : 900, hz = m ? 560 : 600, mx = m ? 280 : 1040, my = 300;
  return rect(0, 0, W, H, 0, 'forest-800') + rect(0, hz, W, H - hz, 0, 'forest-900') +
    '<g data-l="moon">' + haloSVG(mx, my, m ? 200 : 360, 'mustard-500', 0.55) + ringsSVG(mx, my, m ? [110, 160] : [200, 270, 350], 'mustard-300', 1) + '</g>' +
    pixels(0, 0, W, m ? 200 : 260, { cols: ['forest-600', 'forest-700'], n: m ? 8 : 16, sizes: [8, 12], seed: 77 });
}
