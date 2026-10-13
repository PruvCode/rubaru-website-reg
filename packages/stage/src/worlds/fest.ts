import { EASES, ST, clamp, dandiyaStick, ease, eo, grp, lerp, nf, nightSky, path, pixelDissolve, pline, prop, puppetSVG, pxCloud, rect, seg, star4, stepQ, stringLights, walkCycle, walkerSVG } from '@rubaru/art';
import { ARCHIVE, EVENTS, EventCarousel, SectionHeader } from '@rubaru/ui';
import { $l, $q, $qa, layoutEpoch, setT } from '../dom/refs';
import { L, abs, actor, place, svgL, typeBlock } from '../scene/markup';
import { WORLD_LEN } from './lengths';
import { cardPerformers } from '../puppets/dance';
import { perform, walkerAt } from '../puppets/perform';
import { pups } from '../puppets/puppet';
import { revealLines } from '../fx/environment';
import { setDissolve } from '../dom/dissolve';

/* ════════ WORLD C · THE FEST GROUND (night) ════════ */
export function worldFest(m) {
  const W = m ? 390 : 1440, H = m ? 844 : 900, gy = m ? 724 : 792, hz = m ? 560 : 600, S = m ? 1.22 : 2.1;
  const PX = m ? { fr: 120, sn: 250 } : { fr: 700, sn: 840 };
  const OB = m ? [272, 330] : [1080, 380];                                   /* where the morphing object lives */
  /* far: tents, a stage frame, light poles (parallax .35) */
  let far = '';
  for (let i = 0; i < 7; i++) {
    const tx = (m ? 40 : 120) + i * (m ? 260 : 520), th = (m ? 90 : 150) * [1, 0.8, 1.15, 0.9, 1.05, 0.85, 1][i];
    far += path('M' + tx + ',' + hz + 'L' + (tx + th * 0.8) + ',' + (hz - th) + 'L' + (tx + th * 1.6) + ',' + hz + 'Z', i % 2 ? 'forest-700' : 'forest-600') + star4(tx + th * 0.8, hz - th - 8, m ? 5 : 8, 'mustard-500') +
      rect(tx + th * 0.6, hz - th * 0.45, th * 0.4, th * 0.45, 0, 'forest-950', 'opacity:.5');
  }
  far += rect(m ? 520 : 1700, hz - (m ? 150 : 240), m ? 220 : 420, m ? 150 : 240, 0, 'forest-600') + rect((m ? 520 : 1700) + 10, hz - (m ? 140 : 226), m ? 200 : 400, m ? 110 : 180, 0, 'forest-700') + rect(m ? 510 : 1690, hz - (m ? 30 : 46), m ? 240 : 440, m ? 10 : 16, 2, 'terracotta-500') + stringLights(m ? 520 : 1700, hz - (m ? 150 : 240), m ? 740 : 2120, hz - (m ? 150 : 240), m ? 12 : 20, m ? 8 : 12);
  far += stringLights(-20, m ? 120 : 150, m ? 700 : 2600, m ? 110 : 130, m ? 30 : 50, m ? 14 : 40);
  /* the path: the CONNECT underline, now dashed, and moving */
  const path0 = '<g data-l="dash"><path d="M-80,' + (gy + 8) + 'L' + (W + 80) + ',' + (gy + 8) + '"' + ST('mustard-500', m ? 2.4 : 3.4, 'stroke-dasharray:' + (m ? '12 14' : '18 22')) + '/></g>';
  /* the pair, live rigs (they arrive walking, exactly as World B left them) */
  const SY = gy - (m ? 6 : 12), SS = S * 0.96;
  const fr = puppetSVG('fr', 'fresher', { views: ['side', 'three', 'front'], x: PX.fr, y: gy, s: S });
  const sn = puppetSVG('sn', 'senior', { views: ['side', 'three', 'front'], x: PX.sn, y: SY, s: SS });
  const GM = [m ? 330 : 1240, gy - (m ? 30 : 50), S * 0.72];
  const gamer = puppetSVG('gm', 'gamer', { views: ['three', 'front'], x: GM[0], y: GM[1], s: GM[2] });
  /* a guitar passes in the foreground: the muse strolls across, close to the camera */
  const MUS = m ? 2.2 : 3.6, muse = walkerSVG('mu', 'muse', { s: MUS, y: H + (m ? 90 : 190) });
  const CA = m ? 260 : 520, CB = m ? 160 : 300;
  function camF(p) { return CA * EASES.cruiseOut(seg(p, 0, 0.1)) + CB * ease(seg(p, 0.13, 0.38)); }
  function walkG(p) { return CA * EASES.cruiseOut(seg(p, 0, 0.1)); }       /* the path under their feet (only while they walk) */
  /* EXPLORE — they walk in and stop when the mic drops in; each object gets its own reaction */
  const FR = [
    { p: 0, x: PX.fr, y: gy, s: S, f: 1, pose: 'f-walk-open', walk: { enter: true, ground: walkG, phase: 0.6, looks: [[0, 0], [0.05, 0], [0.075, -0.15]], head: [[0, 0], [0.06, 0], [0.085, -8]] } },
    { p: 0.1, x: PX.fr, pose: 'f-look-up', face: 'curious', ease: 'cruiseOut' },
    { p: 0.12, pose: 'f-look-up', head: -2, glance: 0.2 },                         /* explore stop: looking up at the swinging mic */
    { p: 0.16, pose: 'f-look-up', face: 'grin' },
    { p: 0.185, pose: 'f-startle', f: 1, face: 'unsure', ease: 'antic' },          /* the dandiya cross in front of him */
    { p: 0.215, pose: 'f-laugh', face: 'laugh', ease: 'back' },
    { p: 0.26, pose: 'f-laugh', look: 0.1 },
    { p: 0.285, pose: 'f-wave-shy', look: 0, face: 'grin', ease: 'out' },          /* the gamer waves; he waves back */
    { p: 0.33, pose: 'f-arc-4', ease: 'inOut' }
  ];
  const SN = [
    { p: 0, x: PX.sn, y: SY, s: SS, f: 1, pose: 's-walk-on', walk: { enter: true, ground: walkG, phase: 0.1, looks: [[0, -0.5], [0.04, -0.5], [0.07, 0]] } },
    { p: 0.1, x: PX.sn, pose: 's-stop', face: 'easy', ease: 'cruiseOut' },
    { p: 0.112, pose: 's-hey-antic', ease: 'inOut' },
    { p: 0.12, pose: 's-point-up', face: 'talk', glance: -0.3 },                   /* "look — the stage" */
    { p: 0.165, pose: 's-weight', face: 'grin', ease: 'inOut' },
    { p: 0.2, pose: 's-weight', face: 'laugh' },
    { p: 0.27, pose: 's-weight', face: 'grin' },
    { p: 0.29, pose: 's-hey', ease: 'back' },                                      /* waves at the gamer */
    { p: 0.33, pose: 's-you-new', ease: 'inOut' }
  ];
  const GMK = [
    { p: 0, s: GM[2], f: -1, pose: 'g-phone' },
    { p: 0.275, pose: 'g-phone' },
    { p: 0.29, pose: 'g-wave-far', face: 'grin', ease: 'back' },                   /* looks up from his phone, waves them over */
    { p: 0.34, pose: 'g-cheer', ease: 'inOut' }
  ];
  /* the morphing set piece: mic → ticket → controller → camera → the Freshers Party card */
  const mic = '<g data-ob="mic"><g data-l="swing">' + pline([[0, -OB[1] - 40], [0, -40]], 'forest-950', m ? 2 : 3) + prop('mic', { x: 0, y: 0, s: m ? 1.4 : 2.6 }) + '</g></g>';
  const tik = '<g data-ob="ticket" style="opacity:0">' + prop('ticket', { x: 0, y: 0, s: m ? 1.6 : 3 }) + '</g>';
  const ctl = '<g data-ob="ctl" style="opacity:0">' + prop('controller', { x: 0, y: 0, s: m ? 1.6 : 3 }) + '</g>';
  const cam = '<g data-ob="cam" style="opacity:0">' + prop('camera', { x: 0, y: 0, s: m ? 1.6 : 3 }) + '</g>';
  const clouds = [0, 1, 2, 3].map(function (q) { return '<g data-pc="' + q + '" style="opacity:0">' + pxCloud(0, 0, m ? 60 : 110, [['mustard-500', 'cream-50', 'mustard-300'], ['terracotta-300', 'cream-50', 'mustard-300'], ['forest-400', 'cloth-sage', 'mustard-300'], ['cream-50', 'mustard-500', 'terracotta-300']][q], 50 + q, m ? 18 : 30) + '</g>'; }).join('');
  const morph = actor('ob', OB[0], OB[1], mic + tik + ctl + cam + clouds);
  const sticks = '<g data-l="dandiya" style="opacity:0"><g data-l="dl">' + grp('scale(' + (m ? 5 : 11) + ')', dandiyaStick()) + '</g><g data-l="dr">' + grp('scale(' + (m ? 5 : 11) + ')', dandiyaStick()) + '</g></g>';
  /* the live carousel (real component) */
  const ck = m ? 1 : 0.84;
  const carousel = '<div data-l="car" class="rb-story-events" style="position:absolute;left:0;top:' + (m ? 214 : 236) + 'px;width:' + nf(W / ck) + 'px;transform:scale(' + ck + ');transform-origin:0 0">' + EventCarousel({ size: m ? 'm' : 'd', events: EVENTS.concat(ARCHIVE), live: true }) + '</div>';
  const chead = '<div class="rb-events-editorial">' + (m ? '' : '<div data-l="chh">' + SectionHeader({ index: '06', label: "What's happening", total: '09' }) + '</div>') + typeBlock(["WHAT'S", 'HAPPENING?'], m ? 'display-lg-m' : 'display-md', '', ' data-l="ch"') +
    (m ? '' : '<div class="rb-events-copy"><p class="body-lg rb-body" data-l="cb">Make room for MAITRI. Meet the community, find your rhythm and make a memory.</p><p class="rb-serif serif-aside">Bring a friend. Or make one there.</p></div>') + '</div>';
  const head = m ? '' : abs(80, 118, SectionHeader({ index: '05', label: 'Explore', total: '09' }), 'width:1280px" data-l="h6');
  const etype = abs(m ? 16 : 66, m ? 330 : 446, typeBlock(['EXPLORE.'], m ? 'display-xl-m' : 'display-xl', m ? 'font-size:68px' : 'font-size:236px', ' data-l="tw"'));
  const copy = m ? abs(20, 226, '<p class="body-sm rb-body" data-l="ec" style="width:250px">Music, games, garba, stages, late-night jams. Rubaru puts them on your path.</p>')
    : abs(1110, 176, '<p class="body-lg rb-body" data-l="ec" style="width:250px">Music, games, garba, stages, late-night jams. Rubaru puts them on your path.</p>');
  const out = puppetSVG('out', 'fresher', { views: ['side'], s: S });
  const html =
    L('sky', 'sky', svgL(W, H, nightSky(m))) +
    L('far', 'world', svgL(W, H, far)) +
    L('path', 'world', svgL(W, H, path0), 'z-index:12') +
    L('crowd', 'crowd', svgL(W, H, gamer)) +
    L('hero', 'hero', svgL(W, H, sn + fr)) +
    L('fgw', 'fg', svgL(W, H, muse), 'z-index:39') +
    L('type', 'fg', etype + head + copy, 'z-index:28') +                  /* EXPLORE. sits behind the pair */
    L('obj', 'fg', svgL(W, H, morph + sticks), 'z-index:38') +
    L('ui', 'ui', chead + carousel) +
    L('wash', 'top', svgL(W, H, pixelDissolve(W, H, m ? 30 : 48, 'cream-100', 8)), 'z-index:58;pointer-events:none') +
    L('out', 'top', svgL(W, H, out), 'z-index:60');
  /* carousel geometry is measured once per layout / scroll position, never inside the frame loop's writes */
  const geo = { key: '', rects: [] as number[][], vc: -1 };
  function geoFresh(r) {
    const tr = $q(r, '.rb-carousel-track');
    if (tr && !tr.__rbGeo) { tr.__rbGeo = 1; tr.addEventListener('scroll', function () { geo.key = ''; }, { passive: true }); }
    if (geo.key !== 'k' + layoutEpoch) { geo.key = 'k' + layoutEpoch; geo.rects = []; geo.vc = -1; }
  }
  function cardRect(r, i) { geoFresh(r); return geo.rects[i] || (geo.rects[i] = measureCard(r, i)); }
  function viewCard(r) { geoFresh(r); if (geo.vc < 0) geo.vc = measureView(r); return geo.vc; }
  /* card rectangle in artboard px, measured from the live carousel */
  function measureCard(r, i) {
    const cards = $qa(r, '.rb-ecard'), c = cards[i]; if (!c) return [0, 0, W, H];
    const rr = r.getBoundingClientRect(), k = rr.width / W || 1, b = c.getBoundingClientRect();
    return [(b.left - rr.left) / k, (b.top - rr.top) / k, b.width / k, b.height / k];
  }
  /* the card he steps out of: the one the visitor left in view */
  function measureView(r) {
    const tr = $q(r, '.rb-carousel-track'); if (!tr) return 0;
    const c0 = tr.querySelector<HTMLElement>('.rb-ecard'), stepW = (c0 ? c0.offsetWidth : 520) + (m ? 14 : 24);
    return clamp(Math.round(tr.scrollLeft / stepW), 0, tr.querySelectorAll('.rb-ecard').length - 1);
  }
  return {
    name: 'fest', theme: 'dark', len: WORLD_LEN.fest * (m ? 0.85 : 1), w: W, h: H, html: html,
    beats: [['06', 'Explore', 0, 0.4], ['07', 'Events', 0.4, 0.52], ['08', 'Out of the card', 0.52, 1]],
    update: function (r, p) {
      const camx = camF(p);
      if (!r.__liveCards) { r.__liveCards = cardPerformers(r); r.__liveCards(0); }
      setT($l(r, 'far'), { x: -0.35 * camx, o: seg(p, 0.005, 0.07) * (1 - 0.5 * seg(p, 0.36, 0.42)) });
      const dash = $q(r, '[data-l="dash"]'); if (dash) dash.setAttribute('transform', 'translate(' + nf(-(camx % (m ? 26 : 40))) + ',0)');
      setT($l(r, 'path'), { o: 1 - seg(p, 0.36, 0.42) });
      /* the pair */
      perform(r, 'fr', 'fresher', FR, p);
      perform(r, 'sn', 'senior', SN, p);
      setT($l(r, 'hero'), { o: 1 - seg(p, 0.33, 0.37) });
      /* the muse and his guitar, close to the camera */
      const mt = seg(p, 0.135, 0.255), mx = lerp(m ? -120 : -260, m ? 520 : 1720, mt);
      walkerAt(r, 'mu', 'muse', mx, H + (m ? 90 : 190), MUS, 1, mt > 0 && mt < 1 ? 1 : 0, (mx + 260) / MUS * 0.5, { phase: 0.3, look: -0.4 });
      /* EXPLORE. — they walk behind it */
      revealLines(r, '[data-l="tw"]', p, 0.03, 0.1, 0);
      setT($l(r, 'type'), { x: -(m ? 80 : 240) * seg(p, 0.1, 0.36), o: 1 - seg(p, 0.3, 0.36) });
      /* the set pieces */
      const ob = function (n) { return $q(r, '[data-ob="' + n + '"]'); }, pc = function (q) { return $q(r, '[data-pc="' + q + '"]'); };
      const vis = function (el, on) { if (el) el.style.opacity = on ? 1 : 0; };
      const micT = seg(p, 0.04, 0.13), sw = $q(r, '[data-l="swing"]');
      if (sw) { sw.setAttribute('transform', 'translate(0,' + nf(-(m ? 400 : 520) * (1 - eo(seg(p, 0.04, 0.08)))) + ') rotate(' + nf(Math.sin(micT * 9) * 18 * (1 - micT * 0.7)) + ' 0 ' + nf(-OB[1] - 40) + ')'); }
      vis(ob('mic'), p >= 0.04 && p < 0.13);
      /* pixel bursts between objects: stepped, scatter then gather */
      [[0.13, 0.16], [0.23, 0.26], [0.31, 0.33], [0.345, 0.39]].forEach(function (w, q) {
        const t = seg(p, w[0], w[1]), e = pc(q); if (!e) return;
        const on = p >= w[0] && p < w[1], tq = stepQ(t, 6), sc = q === 3 ? lerp(1.3, 2.2, tq) : 1 + 0.5 * Math.sin(tq * Math.PI);
        e.style.opacity = on ? 1 - 0.4 * Math.abs(tq - 0.5) : 0;
        if (q === 3) { const c0 = cardRect(r, 0); e.setAttribute('transform', 'translate(' + nf((c0[0] + c0[2] / 2 - OB[0]) * ease(t)) + ',' + nf((c0[1] + c0[3] / 2 - OB[1]) * ease(t)) + ') scale(' + nf(sc) + ')'); }
        else e.setAttribute('transform', 'scale(' + nf(sc) + ')');
      });
      const tkT = seg(p, 0.16, 0.23);
      vis(ob('ticket'), p >= 0.16 && p < 0.23);
      const tke = ob('ticket'); if (tke) tke.setAttribute('transform', 'translate(' + nf((m ? 60 : 160) - (m ? 120 : 340) * tkT) + ',' + nf(-30 * Math.sin(tkT * 3)) + ') rotate(' + nf(-30 + 420 * tkT) + ')');
      const ctT = seg(p, 0.26, 0.31);
      vis(ob('ctl'), p >= 0.26 && p < 0.31);
      const cte = ob('ctl'); if (cte) cte.setAttribute('transform', 'translate(' + nf(lerp(0, m ? 20 : 90, ctT)) + ',' + nf(lerp(0, m ? 160 : 220, ctT)) + ') scale(' + nf(lerp(1, 0.25, ease(ctT))) + ') rotate(' + nf(12 * ctT) + ')');
      vis(ob('cam'), p >= 0.33 && p < 0.345);
      place(r, 'ob', OB[0], OB[1], 1, p < 0.39 ? 1 : 0);
      /* dandiya cross the frame as a wipe */
      const dT = seg(p, 0.19, 0.235), dg = $q(r, '[data-l="dandiya"]');
      if (dg) {
        dg.style.opacity = dT > 0 && dT < 1 ? 1 : 0;
        const dl = $q(r, '[data-l="dl"]'), dr = $q(r, '[data-l="dr"]');
        if (dl) dl.setAttribute('transform', 'translate(' + nf(lerp(-W * 0.3, W * 1.2, dT)) + ',' + nf(H * 0.62) + ') rotate(' + nf(lerp(-70, 50, dT)) + ')');
        if (dr) dr.setAttribute('transform', 'translate(' + nf(lerp(W * 1.3, -W * 0.2, dT)) + ',' + nf(H * 0.55) + ') rotate(' + nf(lerp(70, -50, dT)) + ')');
      }
      /* the gamer, first seen by the controller */
      perform(r, 'gm', 'gamer', GMK, p, { dx: GM[0], dy: GM[1] });
      const gmL = pups(r).gm; if (gmL) gmL.place(GM[0], GM[1], GM[2], -1, seg(p, 0.25, 0.28) * (1 - seg(p, 0.34, 0.38)));
      setT($l(r, 'ec'), {}); const ec = $q(r, '[data-l="ec"]'); if (ec) ec.style.opacity = seg(p, 0.06, 0.1) * (1 - seg(p, 0.3, 0.34));
      const h6 = $q(r, '[data-l="h6"]'); if (h6) h6.style.opacity = seg(p, 0.01, 0.05) * (1 - seg(p, 0.33, 0.37));
      /* the carousel: the last pixel burst rebuilds as the first card, the others slide in after it.
         0.50 is the Events stop: everything has landed, transforms are cleared, the carousel is live. */
      const car = $q(r, '[data-l="car"]'), cards = $qa(r, '.rb-ecard'), cui = $q(r, '.rb-carousel-ui');
      const cIn = seg(p, 0.385, 0.41), live = p >= 0.49 && p <= 0.52, vc = viewCard(r);
      if (car) { car.style.opacity = cIn; car.style.visibility = cIn > 0 && p < 0.72 ? 'visible' : 'hidden'; car.style.pointerEvents = live ? 'auto' : 'none'; }
      for (let ci = 0; ci < cards.length; ci++) {
        const d = Math.min(ci, 3) * 0.012, ct = ci === 0 ? 1 : eo(seg(p, 0.4 + d, 0.445 + d));
        const op = p > 0.52 ? (ci === vc ? 1 - seg(p, 0.66, 0.72) : 1 - seg(p, 0.52, 0.58)) : ct;
        cards[ci].style.transform = ct >= 1 ? '' : 'translateX(' + nf((1 - ct) * (m ? 160 : 280)) + 'px)';
        cards[ci].style.opacity = op >= 1 ? '' : nf(op);
      }
      if (cui) cui.style.opacity = p > 0.52 ? nf(1 - seg(p, 0.52, 0.58)) : '';
      const chOut = 1 - seg(p, 0.52, 0.58);
      const ch = $q(r, '[data-l="ch"]'); revealLines(r, '[data-l="ch"]', p, 0.4, 0.46, 0); if (ch) ch.style.opacity = chOut;
      const cb = $q(r, '[data-l="cb"]'); if (cb) cb.parentNode.style.opacity = seg(p, 0.43, 0.48) * chOut;
      const chh = $q(r, '[data-l="chh"]'); if (chh) chh.style.opacity = seg(p, 0.4, 0.44) * chOut;
      /* out: he steps out of the card that was in view, into the morning, and the cream wash takes the frame */
      const outP = pups(r).out;
      if (p < 0.56) { if (outP) outP.place(0, 0, 1, 1, 0); setDissolve(r, '[data-l="wash"]', seg(p, 0.72, 1) * 1.02); return; }
      const rc = cardRect(r, vc), ox0 = rc[0] + rc[2] * 0.5, dir = PX.fr >= ox0 ? 1 : -1;
      const OUT = [
        { p: 0.56, x: ox0, y: rc[1] + rc[3] * 0.62, s: S * 0.45, f: dir, o: 1, pose: 'f-walk-open', pack: 'hand', walk: { dist: 3 * walkCycle('fresher', 0.3), slump: 0.3, exit: true, phase: 0.1 } },
        { p: 0.9, x: PX.fr, y: gy, s: S, ease: 'cruiseIn' },
        { p: 0.91, pose: 'f-walk-open', walk: { dist: 0.5 * walkCycle('fresher', 0.3), slump: 0.3, enter: true, exit: true, phase: 0.1 } },
        { p: 1, x: PX.fr + 0.0001, ease: 'linear' }
      ];
      perform(r, 'out', 'fresher', OUT, p);
      setDissolve(r, '[data-l="wash"]', seg(p, 0.72, 1) * 1.02);
    }
  };
}
