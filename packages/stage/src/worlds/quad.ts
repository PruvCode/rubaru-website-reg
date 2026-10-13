import { ST, building, bush, clamp, ease, haloSVG, lampLit, lerp, nf, nightSky, pixelDissolve, pixels, pline, puppetSVG, rect, ringsSVG, seg, tree, walkerSVG } from '@rubaru/art';
import { GlassCard, SectionHeader } from '@rubaru/ui';
import { $l, $q, $qa, boxWidth, setT } from '../dom/refs';
import { wipeLeft, wipeRight, wipeTop } from '../fx/wipe';
import { L, abs, actor, gridLines, place, svgL, typeBlock } from '../scene/markup';
import { WORLD_LEN } from './lengths';
import { lampsOn, revealLines, rustle } from '../fx/environment';
import { perform, walkerAt } from '../puppets/perform';
import { setDissolve } from '../dom/dissolve';

/* ════════ WORLD B · THE QUAD (day → dusk) ════════
   The reference performance lives here. Every character is a live rig driven by a track (05-zperform):
     new people   he wanders a few steps in, the crowd crosses, he follows the passers with his eyes
     the senior   (one gesture) the senior walks in, notices him mid-stride, stops, shifts his weight, waves — the fresher startles
     welcome      (one gesture) the fresher turns, hesitates (hand on his neck), the senior steps closer and points the way, the fresher relaxes
     connect      (one gesture) they walk off together, short careful steps beside a long easy stride; the friends react as they arrive
   Feet stay planted: a walker's legs are driven by the distance he covers over the ground, which moves with the camera (×.6). */
export function worldQuad(m) {
  const W = m ? 390 : 1440, H = m ? 844 : 900, gy = m ? 724 : 792, hz = m ? 560 : 600, S = m ? 1.22 : 2.1;
  const FRX = m ? 200 : 1110;
  const SS = S * 0.96, SY = gy - (m ? 6 : 12);                              /* the senior walks one step farther back in depth */
  const SN0 = m ? -46 : -80, SNA = m ? 66 : 640, SNB = m ? 96 : 780;          /* enters · stops and waves · steps closer and points */
  const END = m ? { fr: 110, sn: 210 } : { fr: 700, sn: 860 };                /* where the walk together ends (connect) */
  const PX = m ? { fr: 120, sn: 250 } : { fr: 700, sn: 840 };                /* walking positions = the hand-off to World C */
  const TAB: { mu: number; le?: number } = m ? { mu: 318 } : { mu: 1090, le: 1262 };                       /* the friends, standing in the world */
  const C1 = m ? 180 : 300, C2 = m ? 420 : 1100, C3 = m ? 900 : 1700, GP = 0.6;
  function cam(p) { return C1 * ease(seg(p, 0.11, 0.22)) + C2 * ease(seg(p, 0.6, 0.76)) + C3 * ease(seg(p, 0.88, 1)); }
  function ground(p) { return GP * cam(p); }
  /* far: the quad, wide strip, parallax .35 */
  let far = rect(-200, hz, 4400, H, 0, 'cream-200') + pline([[-200, hz], [4400, hz]], 'forest-950', 1, 'opacity:.2');
  const bx = m ? [40, 300, 560, 900, 1240] : [120, 520, 980, 1520, 2060, 2600];
  bx.forEach(function (x, i) {
    const w = (m ? 150 : 260) * [1, 0.8, 1.2, 0.9, 1.1, 1][i], h = (m ? 120 : 210) * [1, 1.25, 0.85, 1.15, 1, 1.2][i];
    far += building(x, hz, w, h, Object.assign({ sunX: m ? 300 : 1080 }, [{ face: 'forest-100', side: 'forest-200' }, { face: 'cream-50', side: 'cream-300', band: 24, bandCol: 'terracotta-500' }, { face: 'forest-200', side: 'forest-400' }, { face: 'cream-50', side: 'cream-300' }, { face: 'forest-100', side: 'forest-200', band: 20, bandCol: 'mustard-500' }, { face: 'cream-50', side: 'cream-300' }][i]));
    far += tree(x + w + (m ? 24 : 50), hz, m ? 0.7 : 1.1, { leaf: 'forest-400', leaf2: 'forest-200', px: i % 2 ? 7 + i : 0 });
  });
  /* mid: lamps, benches, bushes on the lawn, parallax .6 (the ground the cast walks on) */
  let mid = '';
  for (let i = 0; i < 9; i++) { const lx = (m ? 60 : 160) + i * (m ? 230 : 420); mid += lampLit(lx, gy - (m ? 6 : 10), m ? 120 : 190) + bush(lx + (m ? 80 : 160), gy - 4, m ? 0.7 : 1.1, i % 2 ? 'forest-400' : 'forest-600'); }
  /* crowd: strangers crossing at mid depth (live walkers) */
  const CR: Array<[number, number, string]> = [[m ? 0.9 : 1.45, -1, 'stranger'], [m ? 0.85 : 1.35, 1, 'stranger2'], [m ? 0.95 : 1.5, -1, 'stranger3'], [m ? 0.8 : 1.3, 1, 'stranger']];
  const crowd = CR.map(function (c, j) { return walkerSVG('c' + j, c[2], { mono: 'stranger', s: c[0], y: gy - (m ? 18 : 30) - j * (m ? 4 : 8) }); }).join('');
  /* fg: the near passers and the near building that wipe the words in */
  const fg = walkerSVG('p1', 'stranger3', { mono: 'stranger', s: m ? 2.1 : 3.7, y: H + (m ? 50 : 120) }) + walkerSVG('p2', 'stranger2', { mono: 'stranger', s: m ? 2 : 3.5, y: H + (m ? 40 : 110) }) +
    actor('bld', 0, 0, building(0, H + 40, m ? 260 : 560, m ? 760 : 820, { face: 'forest-200', side: 'forest-400', win: 'cream-50', depth: m ? 30 : 60, cols: m ? 4 : 6, rows: m ? 9 : 10, shadow: false, door: false }));
  /* the cast: live rigs */
  const cast = puppetSVG('sn', 'senior', { views: ['side', 'three'], x: SN0, y: SY, s: SS }) +
    puppetSVG('mu', 'muse', { views: ['three', 'front'], s: S * 0.98, y: gy }) + (m ? '' : puppetSVG('le', 'lens', { views: ['three', 'front'], s: S * 0.98, y: gy })) +
    puppetSVG('fr', 'fresher', { views: ['three', 'front', 'side'], x: FRX, y: gy, s: S });
  /* ── the tracks (quad p). Timing: new people .04→.282 (2 s) · the senior .33→.47 (3.1 s) · welcome .47→.578 (2.6 s) · connect .578→.86 (3 s) ── */
  const FR = [
    { p: 0, x: FRX, y: gy, s: S, f: -1, pose: 'f-look', glance: 0.5 },
    { p: 0.05, pose: 'f-look', look: 0.15 },
    { p: 0.085, look: -0.3 },                                                       /* follows the passer crossing in front */
    { p: 0.1, pose: 'f-turn', look: 0, ease: 'inOut' },
    { p: 0.11, pose: 'f-walk-ready', f: 1, fAt: 0 },
    { p: 0.112, pose: 'f-walk-ready', walk: { ground: ground, slump: 0.85, looks: [[0.112, 0], [0.15, -0.35], [0.19, -0.2], [0.21, 0]] } },   /* a few steps into the new place, looking around */
    { p: 0.22, pose: 'f-walk-ready', ease: 'cruise' },
    { p: 0.24, pose: 'f-away', look: 0.2 },
    { p: 0.27, look: 0.35, glance: -0.4 },                                          /* new-people stop: facing away, toward the campus */
    { p: 0.44, look: 0.3 },
    { p: 0.448, look: -0.25 },                                                      /* the footsteps stop behind him */
    { p: 0.455, pose: 'f-away' },
    { p: 0.461, pose: 'f-startle', ease: 'antic', face: 'unsure' },                /* "hey!" */
    { p: 0.47, look: -1.05, lookAt: 0.2, ease: 'out', glance: -1.05 },              /* senior stop: he has turned his head */
    { p: 0.484, pose: 'f-turn', look: 0, ease: 'inOut' },                           /* the body follows the head */
    { p: 0.497, pose: 'f-look', f: -1, face: 'unsure', ease: 'out' },
    { p: 0.515, x: FRX + (m ? 6 : 10), pose: 'f-hesitate', ease: 'inOut' },        /* half a step back, hand to his neck */
    { p: 0.536, pose: 'f-hesitate', head: 3 },
    { p: 0.552, pose: 'f-relax', look: -0.95, face: 'curious', ease: 'soft' },       /* looks where the senior points */
    { p: 0.566, look: -0.9 },
    { p: 0.578, look: 0, face: 'easy', glance: -0.85 },                             /* welcome stop: relaxed, smiling at him */
    { p: 0.59, pose: 'f-turn', ease: 'inOut' },
    { p: 0.603, pose: 'f-walk-ready', f: 1 },
    { p: 0.607, pose: 'f-walk-ready', walk: { ground: ground, looks: [[0.607, 0], [0.66, -0.12], [0.72, 0]], head: [[0.607, 0], [0.64, -6], [0.74, -3]] } },
    { p: 0.765, x: END.fr, pose: 'f-walk-open', ease: 'cruise' },
    { p: 0.79, pose: 'f-wave-shy', f: 1, ease: 'out' },                             /* a small wave to the new faces */
    { p: 0.83, pose: 'f-arc-3', ease: 'back' },
    { p: 0.86, pose: 'f-arc-3', glance: 0.6, idle: { laugh: true } },              /* connect stop */
    { p: 0.875, pose: 'f-walk-open' },
    { p: 0.877, pose: 'f-walk-open', walk: { dist: 160, exit: true, phase: 0.75 } },
    { p: 1, x: PX.fr, pose: 'f-walk-open', ease: 'cruiseIn' }
  ];
  const SN = [
    { p: 0, x: SN0, y: SY, s: SS, f: 1, o: 0, pose: 'stand-side' },
    { p: 0.334, o: 0 },
    { p: 0.335, o: 1, pose: 's-walk-on', face: 'easy',
      walk: { enter: true, ground: ground, looks: [[0.335, -0.35], [0.372, -0.35], [0.386, 0.06]], faces: [[0.335, 'easy'], [0.38, 'curious']], head: [[0.335, 0], [0.38, 0], [0.392, 4]] } },
    { p: 0.426, x: SNA, pose: 's-stop', face: 'curious', ease: 'cruiseOut' },             /* walk stop: the last step plants */
    { p: 0.437, pose: 's-weight', face: 'easy', ease: 'back' },                     /* weight settles onto one hip, body turns to him */
    { p: 0.449, pose: 's-hey-antic', ease: 'inOut' },
    { p: 0.459, pose: 's-hey', face: 'grin', ease: 'back' },                        /* "hey!" */
    { p: 0.47, pose: 's-you-new', face: 'talk', ease: 'inOut', glance: 0.1, idle: { talk: 1600 } },   /* senior stop: "you new here?" */
    { p: 0.49, pose: 's-you-new', face: 'grin', head: -3 },                         /* a nod as the fresher turns */
    { p: 0.5, pose: 'stand-side', face: 'easy', ease: 'inOut' },
    { p: 0.502, pose: 'stand-side', walk: { ground: ground } },                      /* one step closer */
    { p: 0.528, x: SNB, pose: 's-stop', ease: 'cruise' },
    { p: 0.539, pose: 's-weight', ease: 'inOut' },
    { p: 0.548, pose: 's-hey-antic', face: 'talk', ease: 'inOut' },
    { p: 0.559, pose: 's-point-up', face: 'talk', ease: 'back' },                   /* "it's all over there" — over his shoulder */
    { p: 0.578, pose: 's-point-up', face: 'grin', glance: -0.3, idle: { talk: 1400 } },  /* welcome stop */
    { p: 0.59, pose: 's-walk-on', face: 'easy', ease: 'inOut' },
    { p: 0.591, pose: 's-walk-on', walk: { ground: ground, looks: [[0.591, 0], [0.63, -0.6], [0.69, -0.6], [0.72, 0]], faces: [[0.591, 'easy'], [0.63, 'talk'], [0.7, 'grin']] } },
    { p: 0.762, x: END.sn, pose: 's-stop', face: 'grin', ease: 'cruise' },
    { p: 0.785, pose: 's-weight', f: -1, ease: 'inOut' },
    { p: 0.81, pose: 's-intro', face: 'grin', ease: 'back' },                       /* introduces him to the others */
    { p: 0.86, pose: 's-intro', glance: -0.4, idle: { talk: 1500 } },               /* connect stop */
    { p: 0.872, pose: 's-walk-on', f: 1, face: 'easy' },
    { p: 0.875, pose: 's-walk-on', walk: { dist: 230, exit: true, phase: 0.25 } },
    { p: 1, x: PX.sn, pose: 's-walk-on', ease: 'cruiseIn' }
  ];
  const MU = [
    { p: 0, s: S * 0.98, f: -1, pose: 'm-stand', idle: { groove: true } },
    { p: 0.74, pose: 'm-stand' },
    { p: 0.775, pose: 'm-wave', ease: 'back' },                                     /* sees them coming */
    { p: 0.81, pose: 'm-wave' },
    { p: 0.835, pose: 'm-laugh', ease: 'out', idle: { laugh: true } }
  ];
  const LE = [
    { p: 0, s: S * 0.98, f: -1, pose: 'p-check' },
    { p: 0.77, pose: 'p-check' },
    { p: 0.8, pose: 'p-lift', ease: 'inOut' },                                      /* lifts the camera */
    { p: 0.83, pose: 'p-shoot', ease: 'back', glance: 0.3 }
  ];
  const sky = (m ? '' : gridLines(W, m)) + svgL(W, H, '<g data-l="sun">' + haloSVG(m ? 300 : 1080, m ? 330 : 320, m ? 220 : 380, 'mustard-500', 0.75) + ringsSVG(m ? 300 : 1080, m ? 330 : 320, m ? [120, 170] : [220, 300, 380], 'line', 1) + '</g>');
  let sil = ''; bx.forEach(function (x, i) { const w = (m ? 150 : 260) * [1, 0.8, 1.2, 0.9, 1.1, 1][i], h = (m ? 120 : 210) * [1, 1.25, 0.85, 1.15, 1, 1.2][i]; sil += building(x, hz, w, h, { face: 'forest-700', side: 'forest-900', roof: 'forest-600', win: 'mustard-300', winOp: 0.55 }) + tree(x + w + (m ? 24 : 50), hz, m ? 0.7 : 1.1, { leaf: 'forest-700', leaf2: 'forest-600', trunk: 'forest-950' }); });
  const dusk = svgL(W, H, nightSky(m) + '<g data-l="sil">' + sil + '</g>');
  const edge = svgL(W, 60, pixels(0, 0, W, 48, { cols: ['forest-800', 'forest-700', 'forest-600'], n: m ? 26 : 70, sizes: [8, 12, 16, 24], seed: 61 }));
  const t1 = m ? 104 : 168, lh = m ? 40 : 100, wc = m ? 'display-md-m' : 'display-lg';
  const words = abs(m ? 20 : 76, t1, '<h2 class="rb-type ' + wc + '" data-w="1">NEW PEOPLE.</h2>') + abs(m ? 20 : 76, t1 + lh, '<h2 class="rb-type ' + wc + '" data-w="2">NEW PLACE.</h2>') + abs(m ? 20 : 76, t1 + 2 * lh, '<h2 class="rb-type ' + wc + '" data-w="3">NEW EVERYTHING.</h2>');
  const good = abs(m ? 20 : 80, m ? 150 : 260, '<p class="rb-serif" data-l="good" style="font-size:' + (m ? 72 : 160) + 'px;line-height:1;opacity:0">Good.</p>');
  const ice = abs(m ? 20 : 76, t1, typeBlock(m ? ['SOMEONE', 'HAS TO', 'BREAK', 'THE ICE.'] : ['SOMEONE HAS TO', 'BREAK THE ICE.'], m ? 'display-xl-m' : 'display-lg', '', ' data-l="ice"'));
  const head = m ? '' : abs(80, 118, SectionHeader({ index: '02', label: 'New people', total: '09' }), 'width:1280px;opacity:1" data-l="h3') + abs(80, 118, SectionHeader({ index: '03', label: 'The senior', total: '09' }), 'width:1280px;opacity:0" data-l="h4');
  const cy = m ? 330 : 446;
  const conn = '<div data-theme="dark" class="rb-connect-type" style="position:absolute;inset:0;color:var(--ink)">' + abs(m ? 16 : 66, cy, typeBlock(['CONNECT.'], m ? 'display-xl-m' : 'display-xl', m ? 'font-size:68px' : 'font-size:236px', ' data-l="tw"')) +
    (m ? '' : abs(80, 118, SectionHeader({ index: '04', label: 'Connect', total: '09' }), 'width:1280px" data-l="h5')) + '</div>';
  const uline = svgL(W, H, '<g data-l="ul">' + rect(0, 0, W, m ? 5 : 8, 0, 'mustard-500') + '</g>' + '<g data-l="path" style="opacity:0"><path d="M-20,' + (gy + 8) + 'L' + (W + 20) + ',' + (gy + 8) + '"' + ST('mustard-500', m ? 2.4 : 3.4, 'stroke-dasharray:' + (m ? '12 14' : '18 22')) + '/></g>');
  const ui = '<div data-theme="dark" class="rb-connect-layout"><p class="rb-serif ' + (m ? 'serif-aside' : 'serif-quote') + '" data-l="quote">College feels different once you know someone.</p>' + GlassCard({ index: '04', label: 'Connect', strong: true, attrs: ' data-l="gc"' }) + '</div>';
  const O0 = 'transform-origin:0 0';
  const html =
    L('sky', 'sky', sky) +
    L('far', 'world', svgL(W, H, far), O0) +
    L('dusk', 'world', dusk, 'z-index:11;clip-path:inset(100% 0 0 0);' + O0) +
    L('edge', 'world', edge, 'z-index:11;height:60px;bottom:auto') +
    L('mid', 'world', svgL(W, H, mid), 'z-index:12;' + O0) +
    L('crowd', 'crowd', svgL(W, H, crowd), O0) +
    L('words', 'type', words + good + ice + head) +
    L('hero', 'hero', svgL(W, H, cast), O0) +
    L('conn', 'fg', conn, 'z-index:28') +                                  /* CONNECT. sits behind the cast, so the meeting stays readable */
    L('uline', 'fg', uline, 'z-index:37') +
    L('fg', 'fg', svgL(W, H, fg), O0) +
    L('ui', 'ui', ui) +
    L('wash', 'top', svgL(W, H, pixelDissolve(W, H, m ? 30 : 48, 'cream-100', 5)), 'pointer-events:none');
  /* the camera: trucks with cam(p); pushes in on the meeting (it follows the emotional centre), releases as they walk */
  const CX = (m ? (SNA + FRX) / 2 : (SNA + FRX) / 2 + 20), CY = gy - (m ? 140 : 230);
  function push(p) { return (m ? 0.05 : 0.06) * ease(seg(p, 0.415, 0.47)) + (m ? 0.03 : 0.035) * ease(seg(p, 0.5, 0.56)) - (m ? 0.08 : 0.095) * ease(seg(p, 0.58, 0.64)); }
  function camL(el, tx, k, o?) { if (!el) return; setT(el, { x: (1 - k) * CX + k * tx, y: (1 - k) * CY, s: k, o: o }); }
  return {
    name: 'quad', theme: 'light', len: WORLD_LEN.quad * (m ? 0.85 : 1), w: W, h: H, html: html,
    beats: [['03', 'New everything', 0, 0.36], ['04', 'The senior', 0.36, 0.6], ['05', 'Connect', 0.6, 1]],
    update: function (r, p) {
      const cx = cam(p), k = 1 + push(p), kf = 1 + push(p) * 0.5;
      setDissolve(r, '[data-l="wash"]', 1.02 - seg(p, 0, 0.035) * 1.02);
      camL($l(r, 'far'), -0.35 * cx, kf);
      camL($l(r, 'mid'), -0.6 * cx, k, 1 - seg(p, 0.93, 0.99));
      camL($l(r, 'crowd'), 0, k); camL($l(r, 'hero'), 0, k); camL($l(r, 'fg'), 0, k); camL($l(r, 'dusk'), 0, kf);
      const sl = $q(r, '[data-l="sil"]'); if (sl) { sl.setAttribute('transform', 'translate(' + nf(-0.35 * cx) + ',0)'); sl.style.opacity = 1 - seg(p, 0.92, 0.99); }
      /* beat 03: the words arrive between people */
      const a1 = seg(p, 0.04, 0.14), p1x = lerp(m ? 520 : 1720, m ? -260 : -560, a1), s1 = m ? 2.1 : 3.7;
      walkerAt(r, 'p1', 'stranger3', p1x, H + (m ? 50 : 120), s1, -1, a1 > 0 && a1 < 1 ? 1 : 0, ((m ? 520 : 1720) - p1x) / s1 * 0.8, { phase: 0.2 });
      const w1 = $q(r, '[data-w="1"]'), w2 = $q(r, '[data-w="2"]'), w3 = $q(r, '[data-w="3"]');
      wipeLeft(w1, a1 <= 0 ? 4000 : a1 >= 1 ? 0 : p1x + (m ? 60 : 110) - (m ? 20 : 76));
      const bw = m ? 260 : 560, bxx = lerp(W + 60, -bw - 80, ease(seg(p, 0.11, 0.22)));
      place(r, 'bld', bxx, 0, 1, bxx + bw > 0 && bxx < W ? 1 : 0);
      wipeLeft(w2, bxx + bw - (m ? 20 : 76));
      const a3 = seg(p, 0.18, 0.28), p2x = lerp(m ? -200 : -500, m ? 560 : 1800, a3), s2 = m ? 2 : 3.5;
      walkerAt(r, 'p2', 'stranger2', p2x, H + (m ? 40 : 110), s2, 1, a3 > 0 && a3 < 1 ? 1 : 0, (p2x - (m ? -200 : -500)) / s2 * 0.8, { phase: 0.6 });
      if (w3) { const ww = boxWidth(w3, 900), rx = a3 <= 0 ? 0 : a3 >= 1 ? ww : clamp(p2x - (m ? 50 : 100) - (m ? 20 : 76), 0, ww); wipeRight(w3, ww - rx); }
      for (let j = 0; j < 4; j++) {
        const c0 = 0.13 + j * 0.03, ct = seg(p, c0, 0.235 + j * 0.012), dir = CR[j][1], xa = dir > 0 ? (m ? -80 : -150) : (m ? 480 : 1600), xb = dir > 0 ? (m ? 480 : 1600) : (m ? -80 : -150), xc = lerp(xa, xb, ct);
        walkerAt(r, 'c' + j, CR[j][2], xc, gy - (m ? 18 : 30) - j * (m ? 4 : 8), CR[j][0], dir, ct > 0 && ct < 1 ? 1 : 0, Math.abs(xc - xa + ground(p) - ground(c0)) / CR[j][0], { phase: j * 0.27 });
      }
      /* the hard stop: three lines collapse into "Good." */
      const col = ease(seg(p, 0.285, 0.31));
      [w1, w2, w3].forEach(function (w, k2) { if (!w) return; w.style.transform = 'translateY(' + nf((1 - k2) * lh * col) + 'px) scaleY(' + nf(1 - col) + ')'; w.style.transformOrigin = '0 50%'; w.style.opacity = 1 - col; });
      const gd = $q(r, '[data-l="good"]'); if (gd) setT(gd, { o: seg(p, 0.305, 0.325) * (1 - seg(p, 0.355, 0.375)), y: 16 * (1 - seg(p, 0.305, 0.325)) });
      /* beat 04: the senior */
      const ice = $q(r, '[data-l="ice"]'); revealLines(r, '[data-l="ice"]', p, 0.375, 0.42, m ? 0.012 : 0.03); if (ice) ice.style.opacity = 1 - seg(p, 0.58, 0.62);
      const h3 = $q(r, '[data-l="h3"]'), h4 = $q(r, '[data-l="h4"]');
      if (h3) h3.style.opacity = 1 - seg(p, 0.34, 0.37); if (h4) h4.style.opacity = seg(p, 0.37, 0.4) * (1 - seg(p, 0.6, 0.64));
      /* the cast */
      const aF = perform(r, 'fr', 'fresher', FR, p), aS = perform(r, 'sn', 'senior', SN, p);
      rustle(r, null, [aF && { x: aF.x, walk: aF.P.walk }, aS && { x: aS.x, walk: aS.P.walk }], 0.6 * cx, p);
      const wx = (C1 + C2) - cx;                                                      /* the friends stand in the world and arrive with it */
      perform(r, 'mu', 'muse', MU, p, { dx: TAB.mu + wx, dy: gy });
      if (!m) perform(r, 'le', 'lens', LE, p, { dx: (TAB.le as number) + wx, dy: gy });
      /* dusk: the night rises from the ground */
      const dk = ease(seg(p, 0.62, 0.75)), dl = $l(r, 'dusk');
      if (dl) { if (dl.style.clipPath) dl.style.clipPath = ''; wipeTop(dl, 1 - dk, H); }
      const ed = $l(r, 'edge'); if (ed) { ed.style.transform = 'translateY(' + nf((1 - dk) * H - (m ? 36 : 48)) + 'px)'; ed.style.opacity = dk > 0 && dk < 1 ? 1 : 0; }
      const sun = $q(r, '[data-l="sun"]'); if (sun) { sun.style.transform = 'translateY(' + nf(260 * seg(p, 0.6, 0.74)) + 'px)'; sun.style.opacity = 1 - seg(p, 0.66, 0.74); }
      lampsOn(r, p, 0.648, 0.07, 0.6 * cx, W);
      const th = p > 0.73 ? 'dark' : 'light'; if (r.getAttribute('data-theme') !== th) r.setAttribute('data-theme', th);
      /* CONNECT. — the pair walks behind it; its underline drops to become the path */
      const exitT = seg(p, 0.88, 1);
      revealLines(r, '[data-l="tw"]', p, 0.66, 0.74, 0);
      const cn = $q(r, '[data-l="tw"]'); if (cn) cn.parentNode.style.transform = 'translateX(' + nf(-(m ? 200 : 600) * ease(exitT)) + 'px)';
      if (cn) cn.style.opacity = 1 - seg(p, 0.9, 0.98);
      const h5 = $q(r, '[data-l="h5"]'); if (h5) h5.style.opacity = seg(p, 0.7, 0.74) * (1 - seg(p, 0.88, 0.92));
      const ul = $q(r, '[data-l="ul"]'), ux = m ? 20 : 80, uy = cy + (m ? 84 : 222), uw = (m ? 350 : 1280) * ease(seg(p, 0.7, 0.77));
      const drop = ease(seg(p, 0.9, 0.98));
      if (ul) { ul.setAttribute('transform', 'translate(' + nf(lerp(ux, -20, drop)) + ',' + nf(lerp(uy, gy + 6, drop)) + ') scale(' + nf(Math.max(0.001, lerp(uw, W + 40, drop)) / W) + ',' + nf(lerp(1, 0.45, drop)) + ')'); ul.style.opacity = 1 - seg(p, 0.97, 1); }
      const pth = $q(r, '[data-l="path"]'); if (pth) pth.style.opacity = seg(p, 0.96, 1);
      const gc = $q(r, '[data-l="gc"]'), qt = $q(r, '[data-l="quote"]');
      if (gc) setT(gc, { o: seg(p, 0.8, 0.85) * (1 - seg(p, 0.88, 0.92)), y: 24 * (1 - seg(p, 0.8, 0.85)) });
      if (qt) setT(qt, { o: seg(p, 0.82, 0.86) * (1 - seg(p, 0.88, 0.92)) });
    }
  };
}
