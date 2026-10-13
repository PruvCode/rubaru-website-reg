/* ── 01 core: palette fallbacks, SVG string helpers, icons ───────────────────────── */
const HEX = {
  'forest-950': '#061d18', 'forest-900': '#082a22', 'forest-800': '#0b352b', 'forest-700': '#134236',
  'forest-600': '#2c6353', 'forest-400': '#6a9486', 'forest-200': '#b5cbc2', 'forest-100': '#dbe6df',
  'cream-50': '#fbf7ee', 'cream-100': '#f4e8cf', 'cream-200': '#eadab8', 'cream-300': '#d9c29b',
  'terracotta-700': '#8e3a26', 'terracotta-500': '#b84f37', 'terracotta-300': '#e2987f', 'terracotta-100': '#f4d0c0',
  'mustard-700': '#7f560a', 'mustard-500': '#d79a22', 'mustard-300': '#eec46e', 'mustard-100': '#f8e6b8',
  'skin-1': '#e5b690', 'skin-2': '#c98d63', 'skin-3': '#a2663f', 'skin-4': '#74462b', 'hair-ink': '#1e1612', 'hair-sheen': '#4a352b',
  'cloth-oat': '#e7cfa4', 'cloth-oat-shade': '#cdb083', 'cloth-charcoal': '#26302b', 'cloth-sage': '#7e9c88',
  'cloth-blush': '#e3a68a', 'shade': '#061d1829', 'stranger': '#cbcbb3', 'stranger-dark': '#245446'
};
const CFG = { hex: false, mono: null, uid: 0 };

/* colour reference: a token name -> var(--name, #fallback); literal colours pass through */
function col(n) {
  if (CFG.mono && n !== 'none') return CFG.mono;
  if (!n || n === 'none') return 'none';
  if (n.charAt(0) === '#' || n.indexOf('(') > -1) return n;
  if (CFG.hex) return HEX[n] || n;
  return 'var(--' + n + ',' + (HEX[n] || '#000') + ')';
}
function nf(v) { return Math.round(v * 10) / 10; }
function F(n, extra) { return ' style="fill:' + col(n) + (extra ? ';' + extra : '') + '"'; }
function ST(n, w, extra) {
  return ' style="fill:none;stroke:' + col(n) + ';stroke-width:' + nf(w) + ';stroke-linecap:round;stroke-linejoin:round' + (extra ? ';' + extra : '') + '"';
}
function path(d, c, extra) { return '<path d="' + d + '"' + F(c, extra) + '/>'; }
function circ(x, y, r, c, extra) { return '<circle cx="' + nf(x) + '" cy="' + nf(y) + '" r="' + nf(r) + '"' + F(c, extra) + '/>'; }
function ell(x, y, rx, ry, c, extra) { return '<ellipse cx="' + nf(x) + '" cy="' + nf(y) + '" rx="' + nf(rx) + '" ry="' + nf(ry) + '"' + F(c, extra) + '/>'; }
function rect(x, y, w, h, rx, c, extra) {
  return '<rect x="' + nf(x) + '" y="' + nf(y) + '" width="' + nf(w) + '" height="' + nf(h) + '"' + (rx ? ' rx="' + nf(rx) + '"' : '') + F(c, extra) + '/>';
}
function pline(pts, c, w, extra) {
  const d = 'M' + pts.map(function (p) { return nf(p[0]) + ',' + nf(p[1]); }).join('L');
  return '<path d="' + d + '"' + ST(c, w, extra) + '/>';
}
function grp(tr, inner, attrs) { return '<g' + (tr ? ' transform="' + tr + '"' : '') + (attrs || '') + '>' + inner + '</g>'; }
function svgDoc(vb, inner, attrs) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '"' + (attrs || '') + '>' + inner + '</svg>';
}
function rad(a) { return a * Math.PI / 180; }
/* rotate a local point (x,y) by deg (clockwise on screen) */
function rot(p, deg) {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
}
function add(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
/* 0deg points straight down; +deg swings toward +x */
function limbEnd(j, deg, len) { return [j[0] + Math.sin(rad(deg)) * len, j[1] + Math.cos(rad(deg)) * len]; }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function uid(p) { CFG.uid += 1; return (p || 'rb') + CFG.uid; }

/* a 4-point sparkle (the badge's star motif, as a plain geometric shape) */
function star4(x, y, r, c, extra) {
  const k = r * 0.22;
  const d = 'M' + nf(x) + ',' + nf(y - r) + 'C' + nf(x + k * 0.4) + ',' + nf(y - k) + ' ' + nf(x + k) + ',' + nf(y - k * 0.4) + ' ' + nf(x + r) + ',' + nf(y) +
    'C' + nf(x + k) + ',' + nf(y + k * 0.4) + ' ' + nf(x + k * 0.4) + ',' + nf(y + k) + ' ' + nf(x) + ',' + nf(y + r) +
    'C' + nf(x - k * 0.4) + ',' + nf(y + k) + ' ' + nf(x - k) + ',' + nf(y + k * 0.4) + ' ' + nf(x - r) + ',' + nf(y) +
    'C' + nf(x - k) + ',' + nf(y - k * 0.4) + ' ' + nf(x - k * 0.4) + ',' + nf(y - k) + ' ' + nf(x) + ',' + nf(y - r) + 'Z';
  return path(d, c, extra);
}

/* inline UI icons (24 grid, stroke = currentColor) */
const ICON = {
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  'arrow-ne': '<path d="M7 17L17 7M9 7h8v8"/>',
  'arrow-left': '<path d="M20 12H5M11 6l-6 6 6 6"/>',
  'arrow-down': '<path d="M12 4v15M6 13l6 6 6-6"/>',
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  menu: '<path d="M4 9h16M4 15h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  pin: '<path d="M12 21s-6-5.5-6-11a6 6 0 0112 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M9 3.5v4M15 3.5v4"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  photo: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><circle cx="12" cy="12" r="3.2"/>',
  instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r="0.6" fill="currentColor"/>',
  whatsapp: '<path d="M5 19l1.2-3.6A7.5 7.5 0 1112 19.5a7.6 7.6 0 01-3.4-.8z"/>',
  mail: '<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M4 7.5l8 6 8-6"/>',
  form: '<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 9h6M9 13h6M9 17h3"/>'
};
function icon(name, size, extra) {
  const s = size || 18;
  return '<svg class="rb-ic" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + (ICON[name] || '') + '</svg>';
}
