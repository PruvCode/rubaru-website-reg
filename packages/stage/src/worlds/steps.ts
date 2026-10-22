import { ST, bump, bush, campus, ease, eo, esc, haloSVG, lampLit, lerp, nf, packDown, pixelDissolve, pixelEdge, puppetSVG, rect, ringsSVG, seg, star4, stepsBand, tree } from '@rubaru/art';
import { BrandLine, Button, GALLERIES, GalleryCard, SectionHeader } from '@rubaru/ui';
import { $l, $q, $qa, setT } from '../dom/refs';
import { L, abs, actor, blob, gridLines, place, svgL, typeBlock } from '../scene/markup';
import { WORLD_LEN } from './lengths';
import { perform } from '../puppets/perform';
import { revealLines, rustle } from '../fx/environment';
import { setDissolve } from '../dom/dissolve';
import type { ActorFrame, Track, TrackKey } from '@rubaru/art';

/* ════════ WORLD D · THE STEPS (golden hour) ════════
   Every member of the cast is a live rig with a track:
     belong      the group forms: two already waiting, the senior and the dancer arrive from one side, the muse from the other
     memories    the photographer steps out; four flashes, four reactions (the laugh · the party · garba · the gang), four photos
     community   they shuffle in around him; the labels flicker in and leave
     strangers   the others walk down to the step, turn and sit; he becomes the Beat 01 figure again, a gap left in the row
     stories     the senior turns and pats the seat, the muse shuffles over, he walks up, drops his bag, sits; an arm round him; the photo */
export function worldSteps(m) {
  const W = m ? 390 : 1440, H = m ? 844 : 900, gy = m ? 724 : 792, G = m ? 1.22 : 1.95;
  const c = campus(m, { gold: true, empty: true }), cx = c.cx, hz = c.hz;
  const HERO = m ? [268, 1050, 2.55] : [1150, 1130, 4.2];                    /* the Beat 01 spot */
  const CAST = ['dancer', 'senior', 'fresher', 'muse', 'gamer', 'lens'];      /* left → right, the same order as the seats */
  const WX = m ? { dancer: -40, senior: 92, fresher: 195, muse: 300, gamer: 410, lens: 500 } : { dancer: 470, senior: 620, fresher: 790, muse: 960, gamer: 1110, lens: 1260 };
  const CX = m ? { dancer: 0, senior: 100, fresher: 195, muse: 292, gamer: 388, lens: 470 } : { dancer: 520, senior: 660, fresher: 800, muse: 950, gamer: 1090, lens: 1230 };
  const LAB = { senior: 'Seniors', muse: 'Music', dancer: 'Culture', gamer: 'Esports', lens: 'Media' };
  const SEAT = m ? { y: 790, s: 1.3, x: [-5, 95, 195, 295, 395, 495] } : { y: 875, s: 2.1, x: [620, 730, 840, 950, 1060, 1170] };
  const SX: Record<string, number> = {}; CAST.forEach(function (ch, i) { SX[ch] = SEAT.x[i]; });
  /* a loose group, not a line-up: everyone stands at their own depth */
  const DY = { dancer: -10, senior: -16, fresher: 0, muse: 8, gamer: -20, lens: 5 };
  const lane = function (ch) { return DY[ch] * (m ? 0.6 : 1); }, laneS = function (ch) { return G * (1 + DY[ch] / 420); };
  const HEROF = m ? [362, 1004, 2.2] : [1300, 1090, 3.4];                     /* the Beat 01 echo, a step to the side so the row stays readable */
  const actors = CAST.map(function (ch) { return puppetSVG('a-' + ch, ch, { views: ['side', 'three', 'front', 'back'], x: WX[ch], y: gy, s: G }); }).join('');
  const heroP = puppetSVG('lead', 'fresher', { views: ['side', 'front'], x: WX.fresher, y: gy, s: G });
  const bag = actor('bag', SEAT.x[2] + (m ? 10 : 22), SEAT.y + (m ? 18 : 12), packDown(0, 0, m ? 0.5 : 0.82));
  /* ── tracks ── timing: belong 0→.245 (2.8 s) · memories →.44 (2.4 s) · community →.61 (2.2 s) · strangers →.8 (2.8 s) · stories →1 (3 s) */
  const F1 = [0.29, 0.325, 0.36, 0.395];                                         /* the four flashes */
  const react = function (k, ch) { return [{ fresher: 'f-laugh', senior: 's-weight', dancer: 'd-stand', muse: 'm-laugh', gamer: 'g-cheer' }, { fresher: 'f-dance', senior: 's-dance', dancer: 'd-twirl', muse: 'm-play', gamer: 'g-cheer' },
    { fresher: 'f-garba', senior: 's-garba', dancer: 'd-garba', muse: 'm-garba', gamer: 'g-garba' }, { fresher: 'f-pose', senior: 's-arm-around', dancer: 'd-stand', muse: 'm-laugh', gamer: 'g-wave-far' }][k][ch]; };
  const CP = { fresher: 'f-arc-5', senior: 's-pocket-front', muse: 'm-play', lens: 'p-shoot', dancer: 'd-stand', gamer: 'g-phone' };
  const CF = { fresher: 1, senior: -1, muse: -1, lens: -1, dancer: 1, gamer: -1 };
  const stand = { dancer: 'd-stand', senior: 's-pocket-front', muse: 'm-stand', gamer: 'g-stand', lens: 'p-check', fresher: 'f-open' };
  function memKeys(ch, x, f) {      /* memories: anticipate, then hold each reaction through its flash */
    const K: Track = [{ p: 0.25 }];                                                      /* the Belong stop holds until the next gesture */
    F1.forEach(function (t, k) { K.push({ p: t - 0.016, x: k === 3 && ch === 'senior' ? x + (m ? 30 : 60) : x, f: k === 3 && ch === 'senior' ? 1 : f, pose: react(k, ch), ease: k === 3 ? 'inOut' : 'back', face: k === 0 ? 'laugh' : undefined }); K.push({ p: t + 0.008, pose: react(k, ch) }); });
    K.push({ p: 0.445, pose: react(3, ch) });                                   /* held through the Memories stop */
    return K;
  }
  function seatKeys(ch, from, i): Track {  /* strangers: down to the step (walking toward us), turn, sit */
    const t0 = 0.62 + i * 0.008, x = SX[ch];
    return [
      { p: 0.612 },
      { p: t0, x: from, f: 1, pose: 'stand', walk: { front: true, dist: (m ? 70 : 110), pack: 'off' } },
      { p: t0 + 0.08, x: x, y: SEAT.y, s: SEAT.s, pose: 'stand', ease: 'cruise' },
      { p: t0 + 0.092, pose: 'stand-side', ease: 'inOut' },
      { p: t0 + 0.104, pose: 'stand-back', ease: 'inOut' },
      { p: t0 + 0.122, pose: 'sit-back', ease: 'soft', face: 'grin' }
    ];
  }
  const T: Record<string, Track> = {};
  const keys = (k: TrackKey[]): Track => k;
  T.dancer = keys([{ p: 0, x: m ? -260 : -230, y: gy + lane('dancer'), s: laneS('dancer'), f: 1, pose: 'stand-side', o: 1 }, { p: 0.012, pose: 'stand-side', walk: { enter: true } }, { p: 0.2, x: WX.dancer, pose: 'stand-side', ease: 'cruiseOut' }, { p: 0.215, pose: 'd-stand', face: 'grin', ease: 'inOut', glance: 0.4 }])
    .concat(memKeys('dancer', WX.dancer, 1))
    .concat([{ p: 0.455, pose: 'stand-side' }, { p: 0.46, pose: 'stand-side', walk: {} }, { p: 0.51, x: CX.dancer, pose: 'stand-side', ease: 'cruise' }, { p: 0.525, pose: CP.dancer, f: CF.dancer, ease: 'inOut', glance: 0.5 }])
    .concat(seatKeys('dancer', CX.dancer, 0));
  T.senior = keys([{ p: 0, x: m ? -200 : -170, y: gy + lane('senior'), s: laneS('senior'), f: 1, pose: 's-walk-on' }, { p: 0.02, pose: 's-walk-on', walk: { enter: true, looks: [[0.02, -0.4], [0.12, -0.4], [0.17, 0]] } }, { p: 0.19, x: WX.senior, pose: 's-stop', ease: 'cruiseOut' },
    { p: 0.21, pose: 's-stand', face: 'grin', ease: 'inOut', glance: 0.3 }])
    .concat(memKeys('senior', WX.senior, 1))
    .concat([{ p: 0.45, x: WX.senior + (m ? 30 : 60), pose: 's-arm-around' }, { p: 0.47, x: CX.senior, pose: 's-weight', f: 1, ease: 'inOut' }, { p: 0.525, pose: CP.senior, f: CF.senior, ease: 'inOut', glance: 0.35, idle: { talk: 1200 } }])
    .concat(seatKeys('senior', CX.senior, 1))
    .concat([{ p: 0.8, pose: 'sit-back', y: SEAT.y, s: SEAT.s }, { p: 0.815, pose: 'sit-back-turn', ease: 'back' },                      /* turns: he sees him standing there */
      { p: 0.835, pose: 'sit-back-pat', ease: 'inOut' }, { p: 0.855, pose: 'sit-back-pat', ease: 'soft' }, { p: 0.87, pose: 'sit-back-save' },  /* pats the space: "sit" */
      { p: 0.905, pose: 'sit-back-save' }, { p: 0.92, pose: 'sit-back-hug', ease: 'back', idle: { laugh: true } }]);                     /* an arm round him */
  T.muse = keys([{ p: 0, x: m ? 520 : 1650, y: gy + lane('muse'), s: laneS('muse'), f: -1, pose: 'stand-side' }, { p: 0.03, pose: 'stand-side', walk: { enter: true } }, { p: 0.2, x: WX.muse, pose: 'stand-side', ease: 'cruiseOut' },
    { p: 0.215, pose: 'm-stand', f: -1, ease: 'inOut', idle: { groove: true } }])
    .concat(memKeys('muse', WX.muse, -1))
    .concat([{ p: 0.47, x: CX.muse, pose: CP.muse, f: CF.muse, ease: 'inOut', idle: { groove: true } }])
    .concat(seatKeys('muse', CX.muse, 3))
    .concat([{ p: 0.8, y: SEAT.y, s: SEAT.s, pose: 'sit-back' }, { p: 0.82, pose: 'sit-back' }, { p: 0.845, x: SX.muse + (m ? 6 : 12), pose: 'sit-back-scoot', ease: 'inOut' }, { p: 0.865, pose: 'sit-back', ease: 'soft' },   /* shuffles over */
      { p: 0.905, pose: 'sit-back' }, { p: 0.92, pose: 'sit-back-hugL', ease: 'back' }]);
  T.gamer = keys([{ p: 0, x: WX.gamer, y: gy + lane('gamer'), s: laneS('gamer'), f: -1, pose: 'g-phone' }, { p: 0.12, pose: 'g-phone' }, { p: 0.15, pose: 'g-wave-far', face: 'grin', ease: 'back' }, { p: 0.2, pose: 'g-wave-far' }, { p: 0.225, pose: 'g-stand', ease: 'inOut', glance: -0.4 }])
    .concat(memKeys('gamer', WX.gamer, -1))
    .concat([{ p: 0.47, x: CX.gamer, pose: CP.gamer, f: CF.gamer, ease: 'inOut' }])
    .concat(seatKeys('gamer', CX.gamer, 4))
    .concat([{ p: 0.8, y: SEAT.y, s: SEAT.s, pose: 'sit-back' }, { p: 0.86, pose: 'sit-back-lean', ease: 'inOut' }]);
  T.lens = keys([{ p: 0, x: WX.lens, y: gy + lane('lens'), s: laneS('lens'), f: -1, pose: 'p-check' }, { p: 0.13, pose: 'p-check' }, { p: 0.16, pose: 'p-lift', ease: 'inOut' }, { p: 0.19, pose: 'p-shoot', ease: 'back' }, { p: 0.225, pose: 'p-check', ease: 'inOut' },
    { p: 0.249 }, { p: 0.258, pose: 'stand-side', f: 1, ease: 'inOut' }, { p: 0.26, pose: 'stand-side', walk: {} }, { p: 0.276, x: WX.lens + (m ? 40 : 80), pose: 'stand-side', ease: 'cruise' },     /* steps out to frame them */
    { p: 0.283, pose: 'p-lift', f: -1, ease: 'inOut' }, { p: 0.29, pose: 'p-shoot', ease: 'back', glance: 0 }, { p: 0.44, pose: 'p-shoot' },
    { p: 0.47, x: CX.lens, pose: CP.lens, f: CF.lens, ease: 'inOut' }])
    .concat(seatKeys('lens', CX.lens, 5))
    .concat([{ p: 0.8, y: SEAT.y, s: SEAT.s, pose: 'sit-back' }, { p: 0.928, pose: 'sit-back' }, { p: 0.942, pose: 'sit-back-photo', ease: 'back' }]);   /* the last photo */
  T.fresher = keys([{ p: 0, x: WX.fresher - (m ? 70 : 90), y: gy + lane('fresher'), s: laneS('fresher'), f: 1, pose: 'f-walk-open', pack: 'hand', walk: { enter: true, slump: 0.25 } }, { p: 0.07, x: WX.fresher, pose: 'stand-side', ease: 'cruiseOut' },
    { p: 0.085, pose: 'f-open', look: -0.5, face: 'grin', ease: 'inOut' }, { p: 0.14, look: -0.4 }, { p: 0.17, look: 0.45 }, { p: 0.205, look: 0.3 }, { p: 0.225, pose: 'f-laugh', look: 0, face: 'laugh', ease: 'back' }, { p: 0.245, pose: 'f-open', face: 'grin', glance: -0.4 }])
    .concat(memKeys('fresher', WX.fresher, 1))
    .concat([{ p: 0.47, x: CX.fresher, pose: CP.fresher, f: CF.fresher, ease: 'inOut', glance: 0.4 },
      { p: 0.62, pose: CP.fresher }, { p: 0.632, pose: 'stand', walk: { front: true, dist: m ? 130 : 230, pack: 'hand' } },                                /* walks toward us… */
      { p: 0.72, x: HEROF[0], y: HEROF[1], s: HEROF[2], pose: 'stand', ease: 'cruise' }, { p: 0.735, pose: 'stand-side', ease: 'inOut' },
      { p: 0.752, pose: 'stand-back', ease: 'inOut' }, { p: 0.775, pose: 'stand-back', look: 0.25, glance: 0.3 },                                  /* …and turns to face the step: Beat 01 again */
      { p: 0.81, pose: 'stand-back', look: 0.2 }, { p: 0.822, pose: 'stand-back', look: 0, walk: { back: true, dist: 4 * 46, slump: 0.1, pack: 'hand' } },  /* he walks up to the gap */
      { p: 0.88, x: SEAT.x[2], y: SEAT.y, s: SEAT.s, pose: 'stand-back', ease: 'cruise' },
      { p: 0.89, pose: 'sit-back-down', pack: 'off', ease: 'soft' }, { p: 0.903, pose: 'sit-back-look', face: 'grin', ease: 'inOut' }, { p: 0.92, pose: 'sit-back', ease: 'soft' }]);
  /* memories: her camera delivers the event galleries (honest empty states until approved photos exist) */
  const MEM = GALLERIES.slice(0, 4);
  const mem = MEM.map(function (it, k) { return '<a class="rb-memcard rb-memcard--gallery' + (m ? ' is-m' : '') + '" data-mem="' + k + '" href="/media/#gallery-' + esc(it.id) + '" tabindex="-1" aria-label="' + esc(it.title + ': ' + (it.count ? it.count + ' photos' : it.status)) + '" style="width:' + (m ? 170 : 250) + 'px;opacity:0">' + GalleryCard({ gallery: it }) + '</a>'; }).join('');
  const SLOT = m ? { x: [106, 284, 106, 284], y: [424, 438, 652, 666], r: [-3, 2, 2.5, -2], s: 0.86 } : { x: [576, 804, 1032, 1260], y: [552, 570, 556, 572], r: [-4, 2.5, -2, 3.5], s: 0.8 };
  const veil = '<div class="rb-layer" data-l="veil" style="z-index:33;pointer-events:none;opacity:0;background:linear-gradient(to bottom, transparent ' + (m ? '30%' : '38%') + ', var(--cream-50) ' + (m ? '46%' : '62%') + ')"></div>';
  const labs = Object.keys(LAB).map(function (k) { return '<span class="rb-wlabel rb-glass" data-lab="' + k + '" style="opacity:0"><i style="width:7px;height:7px;background:var(--highlight);display:inline-block"></i><span class="meta">' + LAB[k] + '</span></span>'; }).join('');
  const sky = (m ? '' : gridLines(W, m)) + blob(m ? 80 : 1300, m ? 220 : 170, m ? 60 : 120, 'mustard-300', 0.5) +
    svgL(W, H, '<g data-l="sunA">' + haloSVG(cx, m ? 440 : 450, m ? 230 : 380, 'mustard-500', 0.85) + '</g><g data-l="sunB" style="opacity:0">' + haloSVG(cx, m ? 520 : 560, m ? 250 : 420, 'terracotta-500', 0.75) + '</g>' + ringsSVG(cx, m ? 440 : 450, m ? [140, 190, 240] : [230, 300, 380], 'line', 1));
  const ground = svgL(W, H, rect(-W, hz, W * 3, H - hz, 0, 'cream-300') + rect(-W, hz, W * 3, 2, 0, 'forest-950', 'opacity:.18'));
  const lawn = svgL(W, H, '<g data-l="lawn">' + [0, 1, 2, 3, 4, 5, 6].map(function (q) { const x = (m ? 40 : 120) + q * (m ? 240 : 480); return lampLit(x, gy - 8, m ? 120 : 190) + bush(x + (m ? 90 : 200), gy - 2, m ? 0.7 : 1.1, 'forest-400') + tree(x + (m ? 150 : 330), gy - 2, m ? 0.6 : 1, { leaf: 'forest-600', leaf2: 'forest-400' }); }).join('') + '</g>');
  const step = svgL(W, H, '<g data-l="step">' + stepsBand(m ? -10 : 520, m ? 712 : 760, m ? W + 20 : 960, H) + '</g>' + '<g data-l="spark">' + haloSVG(SEAT.x[2], SEAT.y - (m ? 150 : 250), m ? 40 : 70, 'mustard-300', 0.9) + star4(SEAT.x[2], SEAT.y - (m ? 150 : 250), m ? 12 : 20, 'mustard-500') + '</g>');
  const TB = function (cls, lines, x, y, attr, st?) { return abs(x, y, typeBlock(lines, cls, st || '', ' data-l="' + attr + '"')); };
  const type = m
    ? TB('display-xl-m', ['BELONG.'], 20, 98, 'tb') + abs(20, 196, '<p class="rb-serif" data-l="q1" style="font-size:28px;line-height:32px;width:300px;opacity:0">You came here knowing nobody.</p>') +
      TB('display-lg-m', ['MOMENTS', "DON'T", 'DISAPPEAR.'], 20, 98, 'tm') + TB('display-md-m', ['DIFFERENT PEOPLE.', 'SAME CAMPUS.', 'ONE COMMUNITY.'], 20, 98, 'tc', 'font-size:30px') +
      TB('display-lg-m', ['YOU CAME', 'AS STRANGERS.'], 20, 96, 'ta', 'font-size:46px') + TB('display-lg-m', ['YOU LEAVE', 'WITH STORIES.'], 20, 196, 'tz', 'font-size:46px;color:var(--accent-ink)') +
      abs(20, 298, '<p class="rb-serif" data-l="q2" style="font-size:28px;line-height:32px;width:340px;color:var(--accent-ink);opacity:0">Now someone saves you a seat.</p>')
    : abs(80, 118, SectionHeader({ index: '07', label: 'Belong', total: '09' }), 'width:1280px" data-l="hd') +
      TB('display-xl', ['BELONG.'], 70, 150, 'tb', 'font-size:204px') + abs(1030, 196, '<p class="rb-serif serif-quote" data-l="q1" style="width:330px;opacity:0">You came here knowing nobody.</p>') +
      TB('display-lg', ['MOMENTS', "DON'T DISAPPEAR."], 76, 168, 'tm') + TB('display-md', ['DIFFERENT PEOPLE.', 'SAME CAMPUS.', 'ONE COMMUNITY.'], 76, 168, 'tc') +
      TB('display-lg', ['YOU CAME', 'AS STRANGERS.'], 76, 168, 'ta', 'font-size:82px') + TB('display-lg', ['YOU LEAVE', 'WITH STORIES.'], 76, 344, 'tz', 'font-size:82px;color:var(--accent-ink)') +
      abs(80, 536, '<p class="rb-serif serif-quote" data-l="q2" style="width:440px;font-size:46px;line-height:50px;color:var(--accent-ink);opacity:0">Now someone<br>saves you a seat.</p>');
  const ui = m
    ? abs(20, 250, '<div data-l="ua" style="opacity:0"><p class="meta rb-eyebrow" style="margin:0 0 8px">Gallery coming soon</p>' + Button({ label: 'View galleries', variant: 'glass', size: 'sm', href: '/media/' }) + '</div>') +
      abs(20, 240, '<div data-l="uc" style="opacity:0;width:350px"><p class="body-sm rb-body" style="margin-bottom:12px">Rubaru is a way in to every circle on campus.</p>' + Button({ label: 'Join the Rubaru community', size: 'sm' }) + '</div>') +
      abs(20, 350, '<div data-l="uj" style="opacity:0">' + '<div class="rb-ctas">' + Button({ label: 'Join Rubaru' }) + '</div><div style="margin-top:14px">' + BrandLine({}) + '</div></div>')
    : abs(80, 420, '<div data-l="ua" style="opacity:0;width:340px"><p class="rb-serif serif-aside" style="margin-bottom:10px">The best moments deserve to be remembered.</p><p class="meta rb-eyebrow" style="margin:0 0 4px">Gallery coming soon</p><p class="body-sm rb-body" style="margin:0">The memories are yet to be captured. Photos and highlights will find their home here soon.</p><div style="margin-top:14px">' + Button({ label: 'View galleries', variant: 'glass', size: 'sm', href: '/media/' }) + '</div></div>') +
      abs(80, 430, '<div data-l="uc" style="opacity:0;width:420px"><p class="body-lg rb-body" style="margin-bottom:18px">Rubaru is not one club. It is a way in to all of them.</p><div class="rb-ctas">' + Button({ label: 'Join the Rubaru community' }) + Button({ label: 'Follow Rubaru on Instagram', variant: 'outline' }) + '</div></div>') +
      abs(80, 700, '<div data-l="uj" style="opacity:0"><div class="rb-ctas">' + Button({ label: 'Join Rubaru' }) + Button({ label: 'See what is on', variant: 'outline', href: '#events' }) + '</div></div>') + abs(80, 836, '<div data-l="ub" style="opacity:0">' + BrandLine({}) + '</div>');
  const O0 = 'transform-origin:0 0';
  const html =
    L('sky', 'sky', sky) +
    L('ground', 'world', ground) +
    L('far', 'world', svgL(W, H, c.far + c.back + c.gate), O0) +
    L('px', 'world', svgL(W, H, pixelEdge(cx, m ? 520 : 560, m ? 250 : 420, { cols: ['terracotta-300', 'mustard-300', 'terracotta-500'], n: m ? 8 : 14, from: -62, to: -18, sizes: [8, 12, 16, 24], spread: 60, seed: 31 })), 'opacity:0') +
    L('lawn', 'world', lawn, 'z-index:12') +
    L('step', 'crowd', step, O0) +
    L('type', 'type', type) +
    L('hero', 'hero', svgL(W, H, bag + actors), O0) +
    L('labs', 'fg', svgL(W, H, '<g data-l="lines"></g>') + labs) +
    veil + L('mem', 'ui', mem, 'z-index:42;pointer-events:none') +
    L('ui', 'ui', ui) +
    '<div class="rb-layer rb-l-flash" data-l="flash"></div>' +
    L('wash', 'top', svgL(W, H, pixelDissolve(W, H, m ? 30 : 48, 'cream-100', 8)), 'z-index:58;pointer-events:none') +
    L('lead', 'top', svgL(W, H, heroP), 'z-index:60');
  /* the closing pull-back: the frame widens around the saved seat */
  const PB = [SEAT.x[2], SEAT.y - (m ? 120 : 200)];
  function pullL(el, k) { if (el) setT(el, { x: (1 - k) * PB[0], y: (1 - k) * PB[1], s: k }); }
  return {
    /* hook groups that never animate themselves (their animated children are the live elements) */
    staticHooks: ['[data-l="lawn"]'],
    name: 'steps', theme: 'light', len: WORLD_LEN.steps * (m ? 0.85 : 1), w: W, h: H, html: html,
    beats: [['09', 'Belong', 0, 0.26], ['10', 'Memories', 0.26, 0.46], ['11', 'Community', 0.46, 0.64], ['12', 'You came as strangers', 0.64, 0.8], ['13', 'You leave with stories', 0.8, 1]],
    update: function (r, p) {
      /* hand-off from World C: the cream wash lifts around the walking fresher (he is drawn above it until it clears) */
      setDissolve(r, '[data-l="wash"]', 1.02 - seg(p, 0, 0.05) * 1.02);
      perform(r, 'lead', 'fresher', T.fresher, p, { oMul: p < 0.05 ? 1 : 0 });
      /* the camera settles on the Beat 01 axis for the ending */
      const settle = ease(seg(p, 0.62, 0.72));
      setT($l(r, 'lawn'), { o: 1 - seg(p, 0.62, 0.7) });
      const fk = lerp(m ? 0.55 : 0.62, 1, settle), fx = lerp(m ? 330 : 760, 0, settle), fy = lerp(m ? 150 : 160, 0, settle);
      const far = $l(r, 'far'), pk = 1 - (m ? 0.05 : 0.07) * ease(seg(p, 0.94, 1));
      if (far) {
        const tx = fx + (1 - fk) * cx, ty = fy + (1 - fk) * hz;
        far.style.transform = 'translate(' + nf(tx) + 'px,' + nf(ty) + 'px) scale(' + nf(fk) + ')';
        // Keep the distant campus inside its original frame when tablet margins expose the cast.
        far.style.clipPath = 'inset(' + nf(Math.max(0, -ty / fk)) + 'px ' + nf(Math.max(0, W - (W - tx) / fk)) + 'px ' + nf(Math.max(0, H - (H - ty) / fk)) + 'px ' + nf(Math.max(0, -tx / fk)) + 'px)';
      }
      const sun = seg(p, 0.66, 0.9), sa = $q(r, '[data-l="sunA"]'), sb = $q(r, '[data-l="sunB"]'); if (sa) sa.style.opacity = 1 - sun; if (sb) sb.style.opacity = sun;
      setT($l(r, 'px'), { o: seg(p, 0.66, 0.74) });
      const stl = $l(r, 'step'); if (stl) { stl.style.opacity = seg(p, 0.64, 0.7); setT(stl, { x: (1 - pk) * PB[0], y: (1 - pk) * PB[1] + (m ? 60 : 120) * (1 - ease(seg(p, 0.62, 0.72))), s: pk }); }
      pullL($l(r, 'hero'), pk);
      /* ── the cast ── */
      const AC: Record<string, ActorFrame | null> = {};
      CAST.forEach(function (ch) { AC[ch] = perform(r, 'a-' + ch, ch, T[ch], p, { oMul: ch === 'fresher' && p < 0.05 ? 0 : 1 }); });
      rustle(r, null, CAST.map(function (ch) { const A = AC[ch]; return A && { x: A.x, walk: A.P.walk }; }), 0, p);
      /* the backpack: carried, then dropped on the step */
      const dropT = seg(p, 0.885, 0.9);
      place(r, 'bag', SEAT.x[2] + (m ? 10 : 22), SEAT.y + (m ? 18 : 12) - (1 - eo(dropT)) * (m ? 40 : 80), 1, p >= 0.885 ? 1 : 0);
      const sp = $q(r, '[data-l="spark"]'); if (sp) sp.style.opacity = seg(p, 0.76, 0.8) * (1 - seg(p, 0.87, 0.89));
      /* ── type ── */
      const hd = $q(r, '[data-l="hd"]'); if (hd) hd.style.opacity = 1 - seg(p, 0.24, 0.27);
      revealLines(r, '[data-l="tb"]', p, 0.18, 0.24, 0); const tb = $q(r, '[data-l="tb"]'); if (tb) tb.style.opacity = 1 - seg(p, 0.26, 0.29);
      const q1 = $q(r, '[data-l="q1"]'); if (q1) setT(q1, { o: seg(p, 0.04, 0.08) * (1 - seg(p, 0.26, 0.29)), y: 12 * (1 - seg(p, 0.04, 0.08)) });
      revealLines(r, '[data-l="tm"]', p, 0.29, 0.34, 0.04); const tm = $q(r, '[data-l="tm"]'); if (tm) tm.style.opacity = 1 - seg(p, 0.45, 0.48);
      revealLines(r, '[data-l="tc"]', p, 0.5, 0.55, 0.02); const tc = $q(r, '[data-l="tc"]'); if (tc) tc.style.opacity = 1 - seg(p, 0.62, 0.65);
      revealLines(r, '[data-l="ta"]', p, 0.68, 0.74, 0.05);
      revealLines(r, '[data-l="tz"]', p, 0.962, 0.985, 0.012);
      const q2 = $q(r, '[data-l="q2"]'); if (q2) setT(q2, { o: seg(p, 0.955, 0.97), y: 12 * (1 - seg(p, 0.955, 0.97)) });
      const ua = $q(r, '[data-l="ua"]'), uc = $q(r, '[data-l="uc"]'), uj = $q(r, '[data-l="uj"]'), ub = $q(r, '[data-l="ub"]');
      if (ua) ua.style.opacity = seg(p, 0.4, 0.43) * (1 - seg(p, 0.46, 0.48)); if (uc) uc.style.opacity = seg(p, 0.55, 0.58) * (1 - seg(p, 0.62, 0.64));
      if (uj) uj.style.opacity = seg(p, 0.975, 1); if (ub) ub.style.opacity = seg(p, 0.975, 1);
      [ua, uc, uj].forEach(function (e) { if (e) e.style.pointerEvents = +e.style.opacity > 0.5 ? 'auto' : 'none'; });
      /* ── memories: four flashes, four photos out of her camera; they land as a gallery over the frozen moment.
         0.44 is the Memories stop: the gallery is still and every card is a real button (opens the lightbox). ── */
      let fl = 0, lx0 = AC.lens ? AC.lens.x : WX.lens;
      const camPt = m ? [lx0 - 20, gy - 150] : [lx0 - 30, gy - 230], memLive = p >= 0.43 && p <= 0.47;
      const memL = $l(r, 'mem'); if (memL) memL.style.pointerEvents = memLive ? 'auto' : 'none';
      const vl = $l(r, 'veil'); if (vl) vl.style.opacity = nf(0.9 * seg(p, 0.3, 0.36) * (1 - seg(p, 0.46, 0.5)));
      for (let k = 0; k < 4; k++) {
        const t0 = F1[k], el = $q(r, '[data-mem="' + k + '"]'); fl = Math.max(fl, bump(p, t0, t0 + 0.012));
        if (!el) continue;
        const a = seg(p, t0, t0 + 0.012), b = seg(p, t0 + 0.016, t0 + 0.03), cw = m ? 170 : 250, ch2 = cw * 1.42;
        const mid = m ? [195, 430] : [720, 548], slot = [SLOT.x[k], SLOT.y[k]], corner = m ? [300, 120] : [1250, 170];
        let X = lerp(camPt[0], mid[0], eo(a)), Y = lerp(camPt[1], mid[1], eo(a)), sc = lerp(0.12, 1, eo(a)), rt = 0;
        if (b > 0) { X = lerp(mid[0], slot[0], ease(b)); Y = lerp(mid[1], slot[1], ease(b)); sc = lerp(1, SLOT.s, ease(b)); rt = SLOT.r[k] * ease(b); }
        const ct2 = ease(seg(p, 0.46, 0.5)); if (ct2 > 0) { X = lerp(slot[0], corner[0] + k * 5, ct2); Y = lerp(slot[1], corner[1] - k * 4, ct2); sc = lerp(SLOT.s, 0.3, ct2); rt = lerp(SLOT.r[k], [-6, 4, -3, 7][k], ct2); }
        el.style.transform = 'translate(' + nf(X - cw / 2) + 'px,' + nf(Y - ch2 / 2) + 'px) scale(' + nf(sc) + ') rotate(' + nf(rt) + 'deg)';
        el.style.opacity = p >= t0 ? nf(1 - seg(p, 0.47, 0.51)) : 0;
        const ti = memLive ? 0 : -1; if (el.tabIndex !== ti) el.tabIndex = ti;
      }
      /* community labels flicker in and leave, only the people stay */
      let linesG = $q(r, '[data-l="lines"]'), ls = '';
      Object.keys(LAB).forEach(function (kk, q) {
        const e = $q(r, '[data-lab="' + kk + '"]'); if (!e) return;
        const on = p > 0.52 && p < 0.6 ? (Math.floor(p * 900 + q * 2) % 5 !== 0 || p > 0.545 ? 1 : 0) : 0;
        const lx = CX[kk] + (m ? -10 : -40), ly = gy - (m ? 250 : 420) + (q % 2) * (m ? 22 : 40);
        const lk = nf(lx) + ',' + nf(ly) + ',' + on; if (e.__lk !== lk) { e.__lk = lk; e.style.left = nf(lx) + 'px'; e.style.top = nf(ly) + 'px'; e.style.opacity = on; }
        if (on) ls += '<path d="M' + nf(lx + 14) + ',' + nf(ly + 30) + 'L' + nf(CX[kk]) + ',' + nf(gy - (m ? 150 : 300)) + '"' + ST('line-strong', 1) + '/>';
      });
      if (linesG && linesG.__ls !== ls) { linesG.__ls = ls; linesG.innerHTML = ls; }
      /* the flash: memories, and the last photo */
      fl = Math.max(fl, bump(p, 0.945, 0.962) * 1.1);
      const fe = $q(r, '[data-l="flash"]'); if (fe) fe.style.opacity = Math.min(0.8, fl);
    }
  };
}
