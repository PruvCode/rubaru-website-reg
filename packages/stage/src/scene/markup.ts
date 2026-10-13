import { col, nf } from '@rubaru/art';
import { $q } from '../dom/refs';

export function L(name, depth, inner, style?) {
  return '<div class="rb-layer rb-l-' + depth + '" data-l="' + name + '"' + (style ? ' style="' + style + '"' : '') + '>' + inner + '</div>';
}

export function svgL(w, h, inner) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true">' + inner + '</svg>'; }

export function gridLines(w, m) {
  let margin = m ? 20 : 80, cols = m ? 4 : 12, gut = m ? 16 : 24, cw = (w - margin * 2 - gut * (cols - 1)) / cols, out = '';
  for (let i = 0; i <= cols; i++) out += '<i style="left:' + nf(margin + i * (cw + gut) - (i === cols ? gut : 0)) + 'px"></i>';
  return '<div class="rb-grid" aria-hidden="true">' + out + '</div>';
}

export function typeBlock(lines, cls, style?, attrs?) {
  return '<h2 class="rb-type ' + cls + '"' + (style ? ' style="' + style + '"' : '') + (attrs || '') + '>' + lines.map(function (l, i) { return '<span class="rb-line"><span data-line="' + i + '">' + l + '</span></span>'; }).join('') + '</h2>';
}

export function abs(x, y, inner, extra?) { return '<div class="rb-abs" style="left:' + x + 'px;top:' + y + 'px;' + (extra || '') + '">' + inner + '</div>'; }

export function blob(x, y, r, c, op) { return '<div class="rb-blob" style="left:' + (x - r) + 'px;top:' + (y - r) + 'px;width:' + 2 * r + 'px;height:' + 2 * r + 'px;background:' + col(c) + ';opacity:' + (op == null ? 0.5 : op) + '"></div>'; }

/* an actor: a positioned <g> holding a flip-book; move it with place() */
export function actor(name, x, y, inner, extra?) { return '<g data-a="' + name + '" transform="translate(' + nf(x) + ',' + nf(y) + ')"' + (extra || '') + '>' + inner + '</g>'; }

export function place(root, name, x, y, s, o) {
  const g = $q(root, '[data-a="' + name + '"]'); if (!g) return;
  g.setAttribute('transform', 'translate(' + nf(x) + ',' + nf(y) + ')' + (s != null && s !== 1 ? ' scale(' + (Math.round(s * 1000) / 1000) + ')' : ''));
  if (o != null) g.style.opacity = Math.round(o * 1000) / 1000;
}
