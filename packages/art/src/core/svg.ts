import { CFG, col } from './color';

export function nf(v) { return Math.round(v * 10) / 10; }

export function F(n, extra) { return ' style="fill:' + col(n) + (extra ? ';' + extra : '') + '"'; }

export function ST(n, w, extra?) {
  return ' style="fill:none;stroke:' + col(n) + ';stroke-width:' + nf(w) + ';stroke-linecap:round;stroke-linejoin:round' + (extra ? ';' + extra : '') + '"';
}

export function path(d, c, extra?) { return '<path d="' + d + '"' + F(c, extra) + '/>'; }

export function circ(x, y, r, c, extra?) { return '<circle cx="' + nf(x) + '" cy="' + nf(y) + '" r="' + nf(r) + '"' + F(c, extra) + '/>'; }

export function ell(x, y, rx, ry, c, extra?) { return '<ellipse cx="' + nf(x) + '" cy="' + nf(y) + '" rx="' + nf(rx) + '" ry="' + nf(ry) + '"' + F(c, extra) + '/>'; }

export function rect(x, y, w, h, rx, c, extra?) {
  return '<rect x="' + nf(x) + '" y="' + nf(y) + '" width="' + nf(w) + '" height="' + nf(h) + '"' + (rx ? ' rx="' + nf(rx) + '"' : '') + F(c, extra) + '/>';
}

export function pline(pts, c, w, extra?) {
  const d = 'M' + pts.map(function (p) { return nf(p[0]) + ',' + nf(p[1]); }).join('L');
  return '<path d="' + d + '"' + ST(c, w, extra) + '/>';
}

export function grp(tr, inner, attrs?) { return '<g' + (tr ? ' transform="' + tr + '"' : '') + (attrs || '') + '>' + inner + '</g>'; }

export function svgDoc(vb, inner, attrs) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '"' + (attrs || '') + '>' + inner + '</svg>';
}

export function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

export function uid(p?) { CFG.uid += 1; return (p || 'rb') + CFG.uid; }

/* a 4-point sparkle (the badge's star motif, as a plain geometric shape) */
export function star4(x, y, r, c, extra?) {
  const k = r * 0.22;
  const d = 'M' + nf(x) + ',' + nf(y - r) + 'C' + nf(x + k * 0.4) + ',' + nf(y - k) + ' ' + nf(x + k) + ',' + nf(y - k * 0.4) + ' ' + nf(x + r) + ',' + nf(y) +
    'C' + nf(x + k) + ',' + nf(y + k * 0.4) + ' ' + nf(x + k * 0.4) + ',' + nf(y + k) + ' ' + nf(x) + ',' + nf(y + r) +
    'C' + nf(x - k * 0.4) + ',' + nf(y + k) + ' ' + nf(x - k) + ',' + nf(y + k * 0.4) + ' ' + nf(x - r) + ',' + nf(y) +
    'C' + nf(x - k) + ',' + nf(y - k * 0.4) + ' ' + nf(x - k * 0.4) + ',' + nf(y - k) + ' ' + nf(x) + ',' + nf(y - r) + 'Z';
  return path(d, c, extra);
}
