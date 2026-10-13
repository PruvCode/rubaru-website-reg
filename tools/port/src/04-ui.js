/* ── 04 ui: HTML string builders for the functional layer ──────────────────────── */
const ASSETS = {
  badge: '/_blob/766b6492b77c0f8338148ae787554405',      /* round badge, 640px, transparent corners */
  badgeSm: '/_blob/8b53e302cde81ab14a4b33e7c51b39ff',    /* round badge, 160px */
  badgeFull: '/_blob/23d250fc0053388f630be0960d458f92',  /* round badge, full resolution */
  badgeOriginal: '/_blob/650e19830f75635b69f3139c1d6998e2' /* the official file as supplied */
};
const BRAND_LINE = ['Connect', 'Explore', 'Belong'];

function Logo(o) {
  o = o || {};
  const s = o.size || 48;
  return '<img class="rb-logo" src="' + (s > 120 ? ASSETS.badge : ASSETS.badgeSm) + '" width="' + s + '" height="' + s + '" alt="Rubaru, IIIT Kalyani">';
}
function BrandLine(o) {
  o = o || {};
  return '<p class="rb-brandline' + (o.size === 'lg' ? ' rb-brandline--lg' : '') + (o.className ? ' ' + o.className : '') + '">' +
    BRAND_LINE.map(function (w) { return '<span>' + w + '</span>'; }).join('<i aria-hidden="true"></i>') + '</p>';
}
function Button(o) {
  o = o || {};
  const v = o.variant || 'primary', ic = o.icon === undefined ? (v === 'outline' || v === 'link' ? 'arrow-ne' : 'arrow') : o.icon;
  const tag = o.href ? 'a' : 'button';
  return '<' + tag + ' class="rb-btn rb-btn--' + v + (o.size === 'sm' ? ' rb-btn--sm' : '') + (o.block ? ' rb-btn--block' : '') + (o.className ? ' ' + o.className : '') + '"' +
    (o.href ? ' href="' + esc(o.href) + '"' : ' type="button"') + (o.attrs || '') + '>' +
    '<span>' + esc(o.label || 'Join Rubaru') + '</span>' + (ic ? '<span class="rb-btn-ic">' + icon(ic, o.size === 'sm' ? 15 : 18) + '</span>' : '') + '</' + tag + '>';
}
function IconButton(o) {
  o = o || {};
  return '<button type="button" class="rb-iconbtn' + (o.tone === 'solid' ? ' rb-iconbtn--solid' : '') + (o.className ? ' ' + o.className : '') + '" aria-label="' + esc(o.label || '') + '"' + (o.attrs || '') + '>' + icon(o.icon || 'arrow', 20) + '</button>';
}
const STATUS = {
  soon: 'Coming soon', next: 'Up next', open: 'Registration open', closing: 'Registration closing', live: 'Happening today', ended: 'Ended', memories: 'View memories'
};
function StatusPill(o) {
  o = typeof o === 'string' ? { status: o } : (o || {});
  const s = o.status || 'soon';
  return '<span class="rb-pill rb-pill--' + s + '">' + (s === 'open' || s === 'live' || s === 'closing' ? '<i class="rb-pill-dot"></i>' : '') + '<span>' + esc(o.label || STATUS[s]) + '</span>' + (s === 'memories' ? icon('arrow-ne', 13) : '') + '</span>';
}
function GlassCard(o) {
  o = o || {};
  return '<div class="rb-gcard rb-glass' + (o.strong ? ' rb-glass--strong' : '') + (o.className ? ' ' + o.className : '') + '"' + (o.theme ? ' data-theme="' + o.theme + '"' : '') + (o.attrs || '') + '>' +
    '<div class="rb-gcard-top meta"><span>' + esc(o.index || '01') + '</span><span class="rb-rule"></span><span>' + esc(o.label || 'Connect') + '</span></div>' +
    '<p class="rb-gcard-title heading-md">' + (o.lines || ['Meet people.', 'Ask questions.', 'Find your circle.']).map(esc).join('<br>') + '</p>' +
    (o.foot ? '<div class="rb-gcard-foot">' + o.foot + '</div>' : '') + '</div>';
}
function Chip(o) {
  o = o || {};
  return '<span class="rb-chip rb-glass' + (o.className ? ' ' + o.className : '') + '"' + (o.attrs || '') + '>' + (o.icon ? icon(o.icon, 14) : '') + '<span class="meta">' + esc(o.label || '') + '</span>' + (o.value ? '<span class="body-sm">' + esc(o.value) + '</span>' : '') + '</span>';
}
function SectionHeader(o) {
  o = o || {};
  return '<div class="rb-sechead meta' + (o.className ? ' ' + o.className : '') + '"><span class="rb-sechead-n">(' + esc(o.index || '01') + ')</span><span>' + esc(o.label || 'Arrival') + '</span><span class="rb-rule"></span><span>' + esc(o.index || '01') + ' / ' + esc(o.total || '09') + '</span></div>';
}
function Navbar(o) {
  o = o || {};
  const links = o.links || ['About', 'Events', 'Media', 'Community'];
  return '<nav class="rb-nav rb-glass' + (o.compact ? ' is-compact' : '') + (o.mobile ? ' rb-nav--m' : '') + (o.className ? ' ' + o.className : '') + '" data-theme="light"' + (o.attrs || '') + '>' +
    '<a class="rb-nav-brand" href="#top"><img class="rb-logo" src="' + ASSETS.badgeSm + '" alt="Rubaru, IIIT Kalyani"><span class="rb-nav-word"><b>Rubaru</b><small>IIIT Kalyani</small></span></a>' +
    (o.mobile ? '' : '<div class="rb-nav-links">' + links.map(function (l) { return '<a href="#' + l.toLowerCase() + '"' + (o.active === l ? ' aria-current="page"' : '') + '>' + esc(l) + '</a>'; }).join('') + '</div>') +
    '<div class="rb-nav-end">' + Button({ label: o.mobile ? 'Join' : 'Join Rubaru', size: 'sm', href: '#join' }) +
    (o.mobile ? '<button type="button" class="rb-nav-menu" aria-label="Menu">' + icon(o.open ? 'close' : 'menu', 20) + '</button>' : '') + '</div></nav>';
}
function MobileMenu() {
  return '<div class="rb-mmenu" data-theme="dark"><div class="rb-mmenu-links">' +
    ['About', 'Events', 'Media', 'Community'].map(function (l, i) { return '<a href="#' + l.toLowerCase() + '"><span class="meta">0' + (i + 1) + '</span><span class="display-md-m">' + l.toUpperCase() + '</span></a>'; }).join('') +
    '</div>' + Button({ label: 'Join Rubaru', variant: 'primary', block: true }) + BrandLine({}) + '</div>';
}

/* ── events ── */
const EVENTS = [
  { slug: 'freshers-party', title: 'Freshers Party', lines: ['Freshers', 'Party'], status: 'open', date: 'Sat, 18 Oct', time: '6:00 PM onwards', venue: 'Main Auditorium', deadline: 'Thu, 16 Oct · 11:59 PM', cta: 'Register', art: 'party', form: 'https://forms.gle/your-form-id', blurb: 'The first night the whole batch is in one room. Music, games, and a lot of seniors who were exactly where you are a year ago.' },
  { slug: 'garba-night', title: 'Garba Night', lines: ['Garba', 'Night'], status: 'next', date: 'Fri, 24 Oct', time: '7:00 PM', venue: 'Central Lawn', deadline: 'Opens soon', cta: 'Discover', art: 'garba', blurb: 'Dandiya, colour and one very big circle. No experience needed: someone will teach you the steps.' },
  { slug: 'next', title: 'Next Experience', lines: ['Next', 'Experience'], status: 'soon', date: '????', time: '????', venue: '????', cta: 'Notify me', art: 'mystery', blurb: 'Something is being planned. You will hear it here first.' }
];
const ARCHIVE = [
  { slug: 'jamming-session', title: 'Jamming Session', lines: ['Jamming', 'Session'], status: 'memories', date: 'Sep', art: 'jam' },
  { slug: 'esports', title: 'Esports Night', lines: ['Esports', 'Night'], status: 'ended', date: 'Sep', art: 'esports' }
];

/* ── event worlds: the same composition is the card art AND the full-screen world it expands into ── */
function partyWorld(w, h, o) {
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
function garbaWorld(w, h, o) {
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
function garbaRing(n, t, cx, cy, rx, ry) {
  const out = [];
  for (let i = 0; i < n; i++) { const a = t + i * Math.PI * 2 / n, sn = Math.sin(a); out.push({ i: i, x: cx + Math.cos(a) * rx, y: cy + sn * ry, s: 0.8 + 0.2 * (sn + 1) / 2, dir: Math.cos(a + Math.PI / 2) > 0 ? 0 : 1 }); }
  return out.sort(function (a, b) { return a.y - b.y; });
}
function eventArt(kind, w, h, opt) {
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

function EventCard(o) {
  o = o || {};
  const e = o.event || EVENTS[0], m = o.size === 'm';
  const ctaVariant = e.status === 'open' || e.status === 'live' || e.status === 'closing' ? 'accent' : e.status === 'soon' ? 'outline' : 'glass';
  const meta = e.status === 'memories' || e.status === 'ended' ? '' :
    '<dl class="rb-ecard-meta">' + [['Date', e.date], ['Time', e.time], ['Venue', e.venue]].map(function (r) { return '<div><dt class="meta">' + r[0] + '</dt><dd class="body-sm">' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>';
  return '<article class="rb-ecard' + (m ? ' rb-ecard--m' : '') + (o.className ? ' ' + o.className : '') + '" data-status="' + e.status + '"' + (o.attrs || '') + '>' +
    '<div class="rb-ecard-art">' + eventArt(e.art, 520, 640, { live: o.live }) + '</div>' +
    '<svg class="rb-ecard-px" viewBox="0 0 72 72" width="72" height="72" aria-hidden="true">' + pixels(0, 0, 64, 64, { cols: ['mustard-300', 'cream-50', 'mustard-500'], n: 9, sizes: [8, 12, 16], seed: 17 }) + '</svg>' +
    '<div class="rb-ecard-top">' + StatusPill(e.status) + '<span class="rb-ecard-n meta">' + esc(o.index || '01') + '</span></div>' +
    '<div class="rb-ecard-body rb-glass rb-glass--strong" data-theme="light">' +
    '<h3 class="rb-ecard-title ' + (m ? 'display-md-m' : 'display-sm') + '">' + e.lines.map(esc).join('<br>') + '</h3>' + meta +
    '<div class="rb-ecard-cta">' + (e.status === 'ended' ? '<p class="body-sm rb-body" style="margin:0">Thanks for coming. Photos are on the way.</p>' : Button({ label: e.cta || 'Discover', variant: e.status === 'open' || e.status === 'closing' ? 'accent' : e.status === 'soon' ? 'outline' : 'primary', size: 'sm', href: '/events/' + e.slug })) +
    (e.status === 'open' || e.status === 'closing' ? '<span class="meta rb-ecard-deadline">Closes ' + esc(e.deadline) + '</span>' : '') + '</div></div></article>';
}
function EventCarousel(o) {
  o = o || {};
  const evs = o.events || EVENTS, m = o.size === 'm';
  return '<div class="rb-carousel' + (m ? ' rb-carousel--m' : '') + '" data-rb-carousel>' +
    '<div class="rb-carousel-track" tabindex="0" aria-label="Events">' + evs.map(function (e, i) { return EventCard({ event: e, size: o.size, live: o.live, index: '0' + (i + 1) + ' / 0' + evs.length }); }).join('') + '<div class="rb-carousel-end" aria-hidden="true"></div></div>' +
    '<div class="rb-carousel-ui"><div class="rb-carousel-progress"><span class="meta" data-rb-count>01 / 0' + evs.length + '</span><div class="rb-carousel-bar"><i data-rb-bar style="width:' + (100 / evs.length) + '%"></i></div><span class="meta rb-carousel-hint">Drag</span></div>' +
    '<div class="rb-carousel-arrows">' + IconButton({ icon: 'arrow-left', label: 'Previous event', attrs: ' data-rb-prev' }) + IconButton({ icon: 'arrow', label: 'Next event', tone: 'solid', attrs: ' data-rb-next' }) + '</div></div></div>';
}

/* ── media ── */
const MEDIA = [
  { title: 'Freshers Party', meta: '34 photos', kind: 'party', ratio: '4/5', r: -2 },
  { title: 'Week one', meta: 'The gang', kind: 'selfie', ratio: '1/1', r: 3 },
  { title: 'Jamming Session', meta: 'Video · 2:14', kind: 'jam', ratio: '16/10', r: -1.5, video: true },
  { title: 'Garba Night', meta: 'Coming soon', kind: 'garba', ratio: '3/4', r: 2, soon: true },
  { title: 'Esports Night', meta: 'Highlights', kind: 'esports', ratio: '16/10', r: -3 },
  { title: 'Cultural Night', meta: '21 photos', kind: 'culture', ratio: '4/5', r: 1.5 }
];
function selfieArt(w, h) {
  let out = rect(0, 0, w, h, 0, 'mustard-300') + haloSVG(w * 0.5, h * 0.42, w * 0.6, 'cream-50', 0.8);
  out += figure('senior', { x: w * 0.22, y: h + 120, s: 2.1, pose: 's-arm-around', face: 'grin' }) + figure('muse', { x: w * 0.8, y: h + 130, s: 2.1, pose: 'm-laugh', facing: -1 }) +
    figure('fresher', { x: w * 0.5, y: h + 96, s: 2.2, pose: 'f-pose', noPack: true });
  return svgDoc('0 0 ' + w + ' ' + h, out, ' preserveAspectRatio="xMidYMid slice" class="rb-media-svg"');
}
function MediaCard(o) {
  o = o || {};
  const it = o.item || MEDIA[0];
  const rr = String(it.ratio).split('/'), ah = Math.round(520 * (+rr[1]) / (+rr[0]));
  const art = it.kind === 'selfie' ? selfieArt(400, 400) : eventArt(it.kind, 520, ah, { gy: 0.84 });
  return '<figure class="rb-media' + (it.soon ? ' is-soon' : '') + (o.className ? ' ' + o.className : '') + '" style="--rot:' + (o.rot == null ? it.r : o.rot) + 'deg;--ratio:' + it.ratio + (o.style ? ';' + o.style : '') + '"' + (o.attrs || '') + '>' +
    '<div class="rb-media-img">' + art + (it.video ? '<span class="rb-media-play">' + icon('play', 22) + '</span>' : '') + (it.soon ? '<span class="rb-media-soon meta">Coming soon</span>' : '') + '</div>' +
    '<figcaption><span class="rb-media-title">' + esc(it.title) + '</span><span class="meta">' + esc(it.meta) + '</span></figcaption></figure>';
}
function MediaWall(o) {
  o = o || {};
  const items = o.items || MEDIA;
  return '<div class="rb-wall' + (o.size === 'm' ? ' rb-wall--m' : '') + '">' + items.map(function (it, i) { return MediaCard({ item: it, className: 'rb-wall-' + (i + 1), attrs: ' data-speed="' + [0.12, -0.08, 0.18, -0.12, 0.08, -0.16][i % 6] + '"' }); }).join('') + '</div>';
}

function Footer(o) {
  o = o || {};
  const m = o.size === 'm';
  return '<footer class="rb-footer' + (m ? ' rb-footer--m' : '') + '" data-theme="dark">' +
    '<div class="rb-footer-big">' + BrandLine({ size: 'lg' }) + '</div>' +
    '<div class="rb-footer-grid">' +
    '<div class="rb-footer-brand">' + Logo({ size: m ? 88 : 112 }) + '<p class="body-sm">Rubaru is the freshers community of IIIT Kalyani: seniors, events and a lot of first conversations.</p></div>' +
    '<div><p class="meta">Rubaru</p><a href="#about">About</a><a href="#events">Events</a><a href="#media">Media</a><a href="#community">Community</a></div>' +
    '<div><p class="meta">Events</p><a href="/events/freshers-party">Freshers Party</a><a href="/events/garba-night">Garba Night</a><a href="/events/archive">Archive</a></div>' +
    '<div><p class="meta">Say hello</p><a href="#">' + icon('instagram', 16) + ' Instagram</a><a href="#">' + icon('whatsapp', 16) + ' WhatsApp community</a><a href="#">' + icon('mail', 16) + ' Email</a></div>' +
    '</div><div class="rb-footer-base meta"><span>Rubaru · IIIT Kalyani</span><span>Made by students, for the ones who just arrived</span><span>2026</span></div></footer>';
}

/* React wrappers (used only when React is on the page) */
function reactify(fn) {
  return function (props) {
    const R = ROOT_W.React;
    if (!R) return null;
    const p = Object.assign({}, props || {});
    if (p.children && typeof p.children === 'string' && !p.label) p.label = p.children;
    return R.createElement('span', { className: 'rb-r', style: { display: 'contents' }, dangerouslySetInnerHTML: { __html: fn(p) } });
  };
}
var ROOT_W = typeof window !== 'undefined' ? window : {};
