import { CAST, footShadow } from '../cast/cast';
import { CFG, col } from '../core/color';
import { POSES } from '../cast/poses';
import { grp, nf, svgDoc } from '../core/svg';
import { holdMarkup, rigOrder, rigViewParts, shadowMarkup } from './parts';
import { rigSolve, rigXf } from './solve';

/* apply a solved pose to a markup string (static figures): transforms + visibility written inline */
export function rigStatic(c, S, o) {
  const parts = rigViewParts(c, S.view, { bare: o.bare, hairCol: o.hairCol, heads: [S.hv], shadow: o.shadow, face: S.face, down: S.down }), X = rigXf(S);
  const setT = function (s, name, tr) { return s.replace('data-j="' + name + '"', 'data-j="' + name + '" transform="' + tr + '"'); };
  let order = rigOrder(S.view, S.bh, S.fsit && !S.side), out = '';
  order.forEach(function (n) {
    let s = parts[n] || ''; if (!s) return;
    if (n === 'aL' || n === 'aR' || n === 'lL' || n === 'lR') {
      if ((n === 'lL' || n === 'lR') && !S.showLegs) return;
      [1, 2, 3].forEach(function (k) { s = setT(s, n + k, X[n + k]); });
      if (n === 'aL' || n === 'aR') { const hk = S.hands[n === 'aL' ? 0 : 1]; s = s.replace(/<g data-hd="(\w+)"( style="display:none")?/g, function (m0, name) { return '<g data-hd="' + name + '"' + (name === hk ? '' : ' style="display:none"'); }); }
    }
    if (n === 'packB' || n === 'packT') { s = setT(s, n === 'packB' ? 'pack' : 'packT', X.pack); s = s.replace(/<g data-pk="(\w+)">/g, function (m0, st) { return '<g data-pk="' + st + '"' + (st === S.pack ? '' : ' style="display:none"') + '>'; }); }
    if (n === 'straps') { s = setT(s, 'straps', X.straps); s = s.replace(/<g data-pk="(\w+)">/g, function (m0, st) { return '<g data-pk="' + st + '"' + (st === S.pack ? '' : ' style="display:none"') + '>'; }); }
    if (n === 'packH') { if (S.pack !== 'hand') return; s = setT(s, 'packH', X.packHand); }
    if (n === 'torso') s = setT(s, 'torso', X.torso);
    if (n === 'accB' || n === 'acc') s = setT(s, n, X.acc);
    if (n === 'lany') s = setT(s, 'lany', X.lany);
    if (n === 'cam2') { if (S.hold === 'camera-face' || S.hold === 'camera-hands' || S.hold === 'camera-up') return; s = setT(s, 'cam2', X.acc); }
    if (n === 'accN') s = setT(s, 'accN', 'translate(' + nf(S.neck[0]) + ',' + nf(S.neck[1]) + ')');
    if (n === 'neck') s = setT(s, 'neck', X.neck);
    if (n === 'head') {
      s = setT(s, 'head', X.head);
      const fx = S.resid ? ' transform="translate(' + nf(S.resid * c.head[0] * 0.55) + ',0)"' : '';
      if (S.hflip) s = s.replace('<g data-hv="' + S.hv + '"', '<g data-hv="' + S.hv + '" transform="scale(-1,1)"');
      if (fx) s = s.replace('<g data-face="' + S.hv + '"', '<g data-face="' + S.hv + '"' + fx);
    }
    if (n === 'holdB') { s = S.hold === 'guitar' ? '<g data-j="holdB">' + holdMarkup(S) + '</g>' : ''; }
    if (n === 'hold') { s = S.hold && S.hold !== 'guitar' ? '<g data-j="hold">' + holdMarkup(S) + '</g>' : ''; }
    if (n === 'shadow') s = '<g data-j="shadow">' + shadowMarkup(S) + '</g>';
    out += s;
  });
  return out;
}

/* figure(char, { x, y, s, facing, pose, face, view, slump, pack, packHand, noPack, bare, mono, hold, hairCol, shadow }) → SVG <g>
   The static form of the rig. slump 0 (open) … 1 (guarded); pack 'both' · 'one' · 'hand' · 'off'; bare = body only. */
export function figure(char, opts) {
  opts = opts || {};
  const c = typeof char === 'string' ? (CAST[char] || CAST.stranger) : char;
  const P = typeof opts.pose === 'object' ? opts.pose : (POSES[opts.pose || 'stand'] || POSES.stand);
  const prevMono = CFG.mono; if (opts.mono) CFG.mono = col(opts.mono);
  const S = rigSolve(c, P, opts);
  const inner = rigStatic(c, S, opts);
  CFG.mono = prevMono;
  const s = opts.s || 1, f = opts.facing || 1;
  return grp('translate(' + nf(opts.x || 0) + ',' + nf(opts.y || 0) + ') scale(' + nf(s * f * 1000) / 1000 + ',' + nf(s * 1000) / 1000 + ')', inner, ' class="rb-fig2 rb-fig2-' + (typeof char === 'string' ? char : 'x') + '" data-view="' + S.view + '"' + (opts.attrs || ''));
}

export function figureSVG(char, opts) {
  opts = opts || {};
  const w = opts.w || 140, h = opts.h || 250;
  const inner = (opts.shadow === false ? '' : footShadow(w / 2, h - 10, 30)) + figure(char, Object.assign({ x: w / 2, y: h - 10, s: 1 }, opts, { shadow: false }));
  return svgDoc('0 0 ' + w + ' ' + h, inner, ' width="' + (opts.width || w) + '" height="' + (opts.height || h) + '" class="rb-svg"');
}
