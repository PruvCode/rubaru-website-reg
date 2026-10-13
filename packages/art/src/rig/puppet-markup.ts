import { CAST } from '../cast/cast';
import { CFG, col } from '../core/color';
import { nf } from '../core/svg';
import { rigOrder, rigViewParts } from './parts';

/* ── 05 perform: puppets, performance tracks, secondary motion, ambient life ───────────────
   Narrative animation (the director) and character life (this file) are separate systems:
     • a world's update(root, p) evaluates each actor's TRACK at p and poses its PUPPET (deterministic in p);
     • LIFE adds ambient motion on top — breathing, blinks, glances, weight shifts, a backpack settling after a stop —
       on its own clock. It never changes p, a chapter, layout or content, and it is off for tests and reduced motion.  */

/* ── puppets: live rigs bound once; only transforms change per frame ── */
export const PUP_HEADS = { front: ['front', 'three', 'side'], three: ['three', 'front', 'side'], side: ['side', 'three', 'front'], back: ['back', 'side', 'three'] };

/* markup for a live actor: one body rig per view it needs (only one visible at a time) and ONE shared head
   (all its head views), which moves into whichever body rig is active — heads are the heaviest part of a figure */
export function puppetSVG(id, ch, o) {
  o = o || {};
  const c = CAST[ch] || CAST.stranger, views = o.views || ['front', 'three', 'side', 'back'];
  const prevMono = CFG.mono; if (o.mono) CFG.mono = col(o.mono);
  const hv: string[] = o.heads || [];
  if (!o.heads) views.forEach(function (v) { PUP_HEADS[v].forEach(function (h) { if (hv.indexOf(h) < 0) hv.push(h); }); });
  const rigs = views.map(function (v, i) {
    const parts = rigViewParts(c, v, { bare: o.bare, heads: [], shadow: o.shadow !== false, face: o.face });
    parts.head = i ? '<g data-hph="1"></g>' : '<g data-hph="1"></g>' + rigViewParts(c, v, { bare: o.bare, heads: hv, face: o.face }).head.replace('<g data-j="head">', '<g data-j="head" data-hshare="1">');
    return '<g data-rig="' + v + '"' + (i ? ' style="display:none"' : '') + '>' + rigOrder(v, null).map(function (n) { return parts[n] || ''; }).join('') + '</g>';
  }).join('');
  CFG.mono = prevMono;
  return '<g data-pup="' + id + '" data-ch="' + ch + '"' + (o.mono ? ' data-mono="1"' : '') + ' transform="translate(' + nf(o.x || 0) + ',' + nf(o.y || 0) + ') scale(' + nf(o.s || 1) + ')">' + rigs + '</g>';
}

/* a background walker (strangers): in stride the whole time, legs driven by distance so the feet stay planted */
export function walkerSVG(id, ch, o) { o = o || {}; return puppetSVG(id, ch, Object.assign({ views: [o.back ? 'back' : 'side'], heads: [o.back ? 'back' : 'side'] }, o)); }
