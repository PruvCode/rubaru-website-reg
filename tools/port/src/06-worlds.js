/* ── 06 the four worlds ──────────────────────────────────────────────────────────────
   World A · THE GATE (morning, parchment)        beats 01 NEW HERE? · 02 Enter campus
   World B · THE QUAD (day → dusk)                 beats 03 New everything · 04 The senior · 05 Connect
   World C · THE FEST GROUND (night, forest)       beats 06 Explore · 07–08 Events (the live carousel: Freshers Party, Garba Night, next)
   World D · THE STEPS (golden hour, parchment)    beats 09 Belong · 10 Memories · 11 Community · 12 Strangers · 13 Stories (the saved seat)
   Hand-offs: A→B parchment pixel wash · B→C forest + the path line + the two walkers · C→D cream pixel wash + the fresher walking out of the Garba card.
   Only Cast v2 is used. */

const WORLD_LEN = { gate: 2.4, quad: 4.2, fest: 5.8, steps: 6.6 };

/* ════════ WORLD A · THE GATE ════════ */
function worldGate(m) {
  const W = m ? 390 : 1440, H = m ? 844 : 900, c = campus(m), cx = c.cx, hz = c.hz;
  const hx = m ? 268 : 1150, hy = m ? 1050 : 1130, hs = m ? 2.55 : 4.2;
  /* the fresher is a live rig (back view: the head turns through side views when he looks around) */
  const hero = puppetSVG('fr', 'fresher', { views: ['back'], x: hx, y: hy, s: hs });
  const sky = (m ? '' : gridLines(W, m)) + blob(m ? 330 : 1260, m ? 300 : 190, m ? 70 : 130, 'terracotta-300', 0.55) +
    svgL(W, H, '<g class="rb-drift">' + haloSVG(cx, 470, m ? 250 : 430, 'mustard-500', 0.85) + '</g>' + ringsSVG(cx, 470, m ? [150, 205, 260] : [270, 350, 440], 'line', 1) + star4(m ? 330 : 1340, m ? 380 : 330, m ? 8 : 12, 'mustard-500'));
  /* students who cross between him and the gate during the walk-in (live walkers: planted feet) */
  const XS = [[m ? -60 : -120, m ? 700 : 735, m ? 1.05 : 1.55, 1, 'stranger'], [m ? 460 : 1580, m ? 660 : 700, m ? 0.9 : 1.3, -1, 'stranger3'], [m ? -90 : -260, m ? 640 : 672, m ? 0.75 : 1.05, 1, 'stranger2']];
  const cross = XS.map(function (q, i) { return walkerSVG('x' + i, q[4], { mono: 'stranger', x: q[0], y: q[1], s: q[2] }); }).join('');
  /* ARRIVAL — the reference performance, part 1 (gate p):
     he hitches the straps up (anticipation) · lets them settle · looks left, then right · raises his head to the gate ·
     shifts his weight onto one foot (the first step) · walks in, into depth, the pack swaying over each planted foot */
  const FG = [
    { p: 0, x: hx, y: hy, s: hs, pose: 'fb-idle', glance: 0.7 },
    { p: 0.05, pose: 'fb-hitch', ease: 'antic' },
    { p: 0.105, pose: 'fb-settle', ease: 'back' },
    { p: 0.15, pose: 'fb-settle', look: -0.85, lookAt: 0.1 },                 /* looks left … */
    { p: 0.185, look: -0.82 },
    { p: 0.225, look: 0.8 },                                                    /* … then right */
    { p: 0.255, look: 0.78 },
    { p: 0.295, pose: 'fb-up', look: 0 },                                       /* and up, at the gate */
    { p: 0.335, pose: 'fb-shift', ease: 'antic' },
    { p: 0.36, pose: 'fb-up', walk: { back: true, dist: 5 * 46, phase: 0.75, slump: 0.72, exit: true } },
    { p: 0.95, x: cx + (m ? 8 : 26), y: hz + (m ? 132 : 205), s: hs * 0.33, pose: 'stand-back', ease: 'soft' }
  ];
  const head = m
    ? abs(20, 98, typeBlock(['NEW', 'HERE?'], 'display-hero-m')) + abs(20, 290, '<p class="meta rb-eyebrow">The freshers community · IIIT Kalyani</p>') + abs(20, 312, '<p class="body-sm rb-body" style="width:300px">That is where every story starts. Meet seniors, find your thing, find your people.</p>')
    : abs(80, 118, SectionHeader({ index: '01', label: 'New here?', total: '09' }), 'width:1280px') +
      abs(74, 168, typeBlock(['NEW', 'HERE?'], 'display-hero', 'font-size:204px')) +
      abs(80, 528, '<p class="meta rb-eyebrow">Rubaru — the freshers community of IIIT Kalyani</p>') +
      abs(80, 554, '<p class="body-lg rb-body" style="width:470px">That is where every story starts. Rubaru is how freshers meet seniors and find their people.</p>');
  const ui = m
    ? abs(12, 760, '<div class="rb-glass rb-glass--strong" style="padding:10px;border-radius:var(--radius-glass-lg);width:366px">' + Button({ label: 'Begin your journey', block: true, attrs: ' data-go="1"' }) + '</div>', '') +
      abs(20, 364, BrandLine({})) + abs(26, 402, Chip({ icon: 'pin', label: 'You are here', value: 'Main gate', className: 'rb-here' }))
    : abs(80, 690, '<div class="rb-ctas">' + Button({ label: 'Begin your journey', attrs: ' data-go="1"' }) + Button({ label: 'Explore Rubaru', variant: 'outline', href: '#events' }) + '</div>') +
      abs(80, 836, BrandLine({})) + abs(450, 826, '<span class="rb-chip rb-glass"><span class="meta">Scroll to enter campus</span>' + icon('arrow-down', 14) + '</span>') +
      abs(cx - 112, 288, Chip({ icon: 'pin', label: 'You are here', value: 'Main gate', className: 'rb-here' }));
  const fg = m ? foliage(-60, H + 20, 0.9, { seed: 44 }) : foliage(-80, H + 40, 1.5, { seed: 44 }) + foliage(W - 40, H + 60, 1.2, { seed: 45, c: 'forest-400', c2: 'forest-200' });
  const html =
    L('sky', 'sky', sky) +
    L('far', 'world', svgL(W, H, c.far + c.back + '<g data-l="people">' + c.people + '</g>'), 'transform-origin:' + cx + 'px ' + hz + 'px') +
    L('gateL', 'world', svgL(W, H, c.gateL), 'transform-origin:' + cx + 'px ' + (hz - 120) + 'px') +
    L('gateR', 'world', svgL(W, H, c.gateR), 'transform-origin:' + cx + 'px ' + (hz - 120) + 'px') +
    L('px', 'world', svgL(W, H, pixelEdge(cx, 470, m ? 250 : 430, { cols: ['mustard-500', 'mustard-300', 'terracotta-300'], n: m ? 9 : 16, from: -52, to: -4, sizes: [8, 12, 16, 24], spread: m ? 40 : 70, seed: 21 }) + pixels(m ? 300 : 1250, m ? 520 : 560, m ? 80 : 160, m ? 60 : 80, { cols: ['forest-400', 'forest-200'], n: m ? 4 : 7, sizes: [8, 12], seed: 4 })), 'transform-origin:' + cx + 'px 470px') +
    L('cross', 'crowd', svgL(W, H, cross)) +
    L('type', 'type', head) +
    L('hero', 'hero', svgL(W, H, hero)) +
    L('fg', 'fg', svgL(W, H, fg)) +
    L('ui', 'ui', ui) +
    L('wash', 'top', svgL(W, H, pixelDissolve(W, H, m ? 30 : 48, 'cream-100', 5)), 'pointer-events:none');
  return {
    name: 'gate', theme: 'light', len: WORLD_LEN.gate * (m ? 0.85 : 1), w: W, h: H, html: html,
    beats: [['01', 'New here?', 0, 0.26], ['02', 'Enter campus', 0.26, 1]],
    update: function (r, p) {
      const push = ease(seg(p, 0.06, 0.3)), split = ease(seg(p, 0.3, 0.55)), walkT = seg(p, 0.36, 0.84), pass = ease(seg(p, 0.74, 1));
      setT($l(r, 'far'), { s: 1 + 0.12 * push + 0.18 * split + 0.9 * pass });
      setT($l(r, 'sky'), { s: 1 + 0.05 * push + 0.2 * pass, y: -20 * push });
      const sp = (m ? 80 : 220) * split + (m ? 400 : 900) * pass, gs = 1 + 0.1 * push + 0.35 * split + 1.4 * pass;
      setT($l(r, 'gateL'), { x: -sp, s: gs });
      setT($l(r, 'gateR'), { x: sp, s: gs });
      /* HERE? slides right and passes behind him before it goes */
      const tt = ease(seg(p, 0.1, 0.4));
      setT($l(r, 'type'), { x: (m ? 120 : 420) * tt, o: 1 - seg(p, 0.28, 0.42) });
      setT($l(r, 'ui'), { o: 1 - seg(p, 0.04, 0.16) }); const uiL = $l(r, 'ui'); if (uiL) uiL.style.pointerEvents = p < 0.05 ? '' : 'none';
      setT($l(r, 'fg'), { x: -(m ? 60 : 160) * push - (m ? 200 : 500) * pass, y: (m ? 30 : 80) * pass, s: 1 + 0.4 * pass });
      perform(r, 'fr', 'fresher', FG, p, { sMul: 1 + 0.05 * push * (1 - walkT) });
      setT($l(r, 'hero'), { o: 1 - seg(p, 0.86, 0.95) });
      for (let i = 0; i < 3; i++) {
        const ct = seg(p, 0.42 + i * 0.07, 0.72 + i * 0.05), dir = XS[i][3], x0 = i === 1 ? (m ? 460 : 1580) : (m ? -80 : -200), run = (m ? 560 : 1900) * ct;
        walkerAt(r, 'x' + i, XS[i][4], x0 + dir * run, XS[i][1], XS[i][2], dir, ct > 0 && ct < 1 ? 1 : 0, run / XS[i][2], { phase: i * 0.31 });
      }
      setT($l(r, 'cross'), { o: 1 - pass });
      setDissolve(r, '[data-l="wash"]', seg(p, 0.86, 1) * 1.02);
      setT($l(r, 'px'), { s: 1 - 0.3 * seg(p, 0.3, 0.8), o: 1 - 0.7 * seg(p, 0.4, 0.8) });
    }
  };
}

/* ════════ WORLD B · THE QUAD (day → dusk) ════════
   The reference performance lives here. Every character is a live rig driven by a track (05-zperform):
     new people   he wanders a few steps in, the crowd crosses, he follows the passers with his eyes
     the senior   (one gesture) the senior walks in, notices him mid-stride, stops, shifts his weight, waves — the fresher startles
     welcome      (one gesture) the fresher turns, hesitates (hand on his neck), the senior steps closer and points the way, the fresher relaxes
     connect      (one gesture) they walk off together, short careful steps beside a long easy stride; the friends react as they arrive
   Feet stay planted: a walker's legs are driven by the distance he covers over the ground, which moves with the camera (×.6). */
function worldQuad(m) {
  const W = m ? 390 : 1440, H = m ? 844 : 900, gy = m ? 724 : 792, hz = m ? 560 : 600, S = m ? 1.22 : 2.1;
  const FRX = m ? 200 : 1110;
  const SS = S * 0.96, SY = gy - (m ? 6 : 12);                              /* the senior walks one step farther back in depth */
  const SN0 = m ? -46 : -80, SNA = m ? 66 : 640, SNB = m ? 96 : 780;          /* enters · stops and waves · steps closer and points */
  const END = m ? { fr: 110, sn: 210 } : { fr: 700, sn: 860 };                /* where the walk together ends (connect) */
  const PX = m ? { fr: 120, sn: 250 } : { fr: 700, sn: 840 };                /* walking positions = the hand-off to World C */
  const TAB = m ? { mu: 318 } : { mu: 1090, le: 1262 };                       /* the friends, standing in the world */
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
  const CR = [[m ? 0.9 : 1.45, -1, 'stranger'], [m ? 0.85 : 1.35, 1, 'stranger2'], [m ? 0.95 : 1.5, -1, 'stranger3'], [m ? 0.8 : 1.3, 1, 'stranger']];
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
  const conn = '<div data-theme="dark" style="position:absolute;inset:0;color:var(--ink)">' + abs(m ? 16 : 66, cy, typeBlock(['CONNECT.'], m ? 'display-xl-m' : 'display-xl', m ? 'font-size:68px' : 'font-size:236px', ' data-l="tw"')) +
    (m ? '' : abs(80, 118, SectionHeader({ index: '04', label: 'Connect', total: '09' }), 'width:1280px" data-l="h5')) + '</div>';
  const uline = svgL(W, H, '<g data-l="ul">' + rect(0, 0, W, m ? 5 : 8, 0, 'mustard-500') + '</g>' + '<g data-l="path" style="opacity:0"><path d="M-20,' + (gy + 8) + 'L' + (W + 20) + ',' + (gy + 8) + '"' + ST('mustard-500', m ? 2.4 : 3.4, 'stroke-dasharray:' + (m ? '12 14' : '18 22')) + '/></g>');
  const ui = '<div data-theme="dark" style="position:absolute;inset:0;color:var(--ink)">' + (m
    ? abs(20, 230, '<p class="rb-serif serif-aside" data-l="quote" style="width:300px">College feels different once you know someone.</p>')
    : abs(80, 690, GlassCard({ index: '04', label: 'Connect', attrs: ' data-l="gc"' }), 'width:300px') + abs(80, 236, '<p class="rb-serif serif-quote" data-l="quote" style="width:300px">College feels different once you know someone.</p>')) + '</div>';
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
  function camL(el, tx, k, o) { if (!el) return; setT(el, { x: (1 - k) * CX + k * tx, y: (1 - k) * CY, s: k, o: o }); }
  return {
    name: 'quad', theme: 'light', len: WORLD_LEN.quad * (m ? 0.85 : 1), w: W, h: H, html: html,
    beats: [['03', 'New everything', 0, 0.36], ['04', 'The senior', 0.36, 0.6], ['05', 'Connect', 0.6, 1]],
    update: function (r, p) {
      const cx = cam(p), k = 1 + push(p), kf = 1 + push(p) * 0.5;
      setDissolve(r, '[data-l="wash"]', 1.02 - seg(p, 0, 0.035) * 1.02);
      camL($l(r, 'far'), -0.35 * cx, kf);
      camL($l(r, 'mid'), -0.6 * cx, k, 1 - seg(p, 0.93, 0.99));
      camL($l(r, 'crowd'), 0, k); camL($l(r, 'hero'), 0, k); camL($l(r, 'fg'), 0, k); camL($l(r, 'dusk'), 0, kf);
      const sl = r.querySelector('[data-l="sil"]'); if (sl) { sl.setAttribute('transform', 'translate(' + nf(-0.35 * cx) + ',0)'); sl.style.opacity = 1 - seg(p, 0.92, 0.99); }
      /* beat 03: the words arrive between people */
      const a1 = seg(p, 0.04, 0.14), p1x = lerp(m ? 520 : 1720, m ? -260 : -560, a1), s1 = m ? 2.1 : 3.7;
      walkerAt(r, 'p1', 'stranger3', p1x, H + (m ? 50 : 120), s1, -1, a1 > 0 && a1 < 1 ? 1 : 0, ((m ? 520 : 1720) - p1x) / s1 * 0.8, { phase: 0.2 });
      const w1 = r.querySelector('[data-w="1"]'), w2 = r.querySelector('[data-w="2"]'), w3 = r.querySelector('[data-w="3"]');
      wipeFrom(w1, a1 <= 0 ? 4000 : a1 >= 1 ? 0 : p1x + (m ? 60 : 110) - (m ? 20 : 76));
      const bw = m ? 260 : 560, bxx = lerp(W + 60, -bw - 80, ease(seg(p, 0.11, 0.22)));
      place(r, 'bld', bxx, 0, 1, bxx + bw > 0 && bxx < W ? 1 : 0);
      wipeFrom(w2, bxx + bw - (m ? 20 : 76));
      const a3 = seg(p, 0.18, 0.28), p2x = lerp(m ? -200 : -500, m ? 560 : 1800, a3), s2 = m ? 2 : 3.5;
      walkerAt(r, 'p2', 'stranger2', p2x, H + (m ? 40 : 110), s2, 1, a3 > 0 && a3 < 1 ? 1 : 0, (p2x - (m ? -200 : -500)) / s2 * 0.8, { phase: 0.6 });
      if (w3) { const ww = w3.offsetWidth || 900, rx = a3 <= 0 ? 0 : a3 >= 1 ? ww : clamp(p2x - (m ? 50 : 100) - (m ? 20 : 76), 0, ww); w3.style.clipPath = 'inset(-20% ' + nf(ww - rx) + 'px -20% 0)'; }
      for (let j = 0; j < 4; j++) {
        const c0 = 0.13 + j * 0.03, ct = seg(p, c0, 0.235 + j * 0.012), dir = CR[j][1], xa = dir > 0 ? (m ? -80 : -150) : (m ? 480 : 1600), xb = dir > 0 ? (m ? 480 : 1600) : (m ? -80 : -150), xc = lerp(xa, xb, ct);
        walkerAt(r, 'c' + j, CR[j][2], xc, gy - (m ? 18 : 30) - j * (m ? 4 : 8), CR[j][0], dir, ct > 0 && ct < 1 ? 1 : 0, Math.abs(xc - xa + ground(p) - ground(c0)) / CR[j][0], { phase: j * 0.27 });
      }
      /* the hard stop: three lines collapse into "Good." */
      const col = ease(seg(p, 0.285, 0.31));
      [w1, w2, w3].forEach(function (w, k2) { if (!w) return; w.style.transform = 'translateY(' + nf((1 - k2) * lh * col) + 'px) scaleY(' + nf(1 - col) + ')'; w.style.transformOrigin = '0 50%'; w.style.opacity = 1 - col; });
      const gd = r.querySelector('[data-l="good"]'); if (gd) setT(gd, { o: seg(p, 0.305, 0.325) * (1 - seg(p, 0.355, 0.375)), y: 16 * (1 - seg(p, 0.305, 0.325)) });
      /* beat 04: the senior */
      const ice = r.querySelector('[data-l="ice"]'); revealLines(r, '[data-l="ice"]', p, 0.375, 0.42, m ? 0.012 : 0.03); if (ice) ice.style.opacity = 1 - seg(p, 0.58, 0.62);
      const h3 = r.querySelector('[data-l="h3"]'), h4 = r.querySelector('[data-l="h4"]');
      if (h3) h3.style.opacity = 1 - seg(p, 0.34, 0.37); if (h4) h4.style.opacity = seg(p, 0.37, 0.4) * (1 - seg(p, 0.6, 0.64));
      /* the cast */
      const aF = perform(r, 'fr', 'fresher', FR, p), aS = perform(r, 'sn', 'senior', SN, p);
      rustle(r, null, [aF && { x: aF.x, walk: aF.P.walk }, aS && { x: aS.x, walk: aS.P.walk }], 0.6 * cx, p);
      const wx = (C1 + C2) - cx;                                                      /* the friends stand in the world and arrive with it */
      perform(r, 'mu', 'muse', MU, p, { dx: TAB.mu + wx, dy: gy });
      if (!m) perform(r, 'le', 'lens', LE, p, { dx: TAB.le + wx, dy: gy });
      /* dusk: the night rises from the ground */
      const dk = ease(seg(p, 0.62, 0.75)), dl = $l(r, 'dusk');
      if (dl) dl.style.clipPath = 'inset(' + nf((1 - dk) * 100) + '% 0 0 0)';
      const ed = $l(r, 'edge'); if (ed) { ed.style.transform = 'translateY(' + nf((1 - dk) * H - (m ? 36 : 48)) + 'px)'; ed.style.opacity = dk > 0 && dk < 1 ? 1 : 0; }
      const sun = r.querySelector('[data-l="sun"]'); if (sun) { sun.style.transform = 'translateY(' + nf(260 * seg(p, 0.6, 0.74)) + 'px)'; sun.style.opacity = 1 - seg(p, 0.66, 0.74); }
      lampsOn(r, p, 0.648, 0.07, 0.6 * cx, W);
      r.setAttribute('data-theme', p > 0.73 ? 'dark' : 'light');
      /* CONNECT. — the pair walks behind it; its underline drops to become the path */
      const exitT = seg(p, 0.88, 1);
      revealLines(r, '[data-l="tw"]', p, 0.66, 0.74, 0);
      const cn = r.querySelector('[data-l="tw"]'); if (cn) cn.parentNode.style.transform = 'translateX(' + nf(-(m ? 200 : 600) * ease(exitT)) + 'px)';
      if (cn) cn.style.opacity = 1 - seg(p, 0.9, 0.98);
      const h5 = r.querySelector('[data-l="h5"]'); if (h5) h5.style.opacity = seg(p, 0.7, 0.74) * (1 - seg(p, 0.88, 0.92));
      const ul = r.querySelector('[data-l="ul"]'), ux = m ? 20 : 80, uy = cy + (m ? 84 : 222), uw = (m ? 350 : 1280) * ease(seg(p, 0.7, 0.77));
      const drop = ease(seg(p, 0.9, 0.98));
      if (ul) { ul.setAttribute('transform', 'translate(' + nf(lerp(ux, -20, drop)) + ',' + nf(lerp(uy, gy + 6, drop)) + ') scale(' + nf(Math.max(0.001, lerp(uw, W + 40, drop)) / W) + ',' + nf(lerp(1, 0.45, drop)) + ')'); ul.style.opacity = 1 - seg(p, 0.97, 1); }
      const pth = r.querySelector('[data-l="path"]'); if (pth) pth.style.opacity = seg(p, 0.96, 1);
      const gc = r.querySelector('[data-l="gc"]'), qt = r.querySelector('[data-l="quote"]');
      if (gc) setT(gc, { o: seg(p, 0.8, 0.85) * (1 - seg(p, 0.88, 0.92)), y: 24 * (1 - seg(p, 0.8, 0.85)) });
      if (qt) setT(qt, { o: seg(p, 0.82, 0.86) * (1 - seg(p, 0.88, 0.92)) });
    }
  };
}

/* ════════ WORLD C · THE FEST GROUND (night) ════════ */
function worldFest(m) {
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
  const carousel = '<div data-l="car" style="position:absolute;left:0;top:' + (m ? 214 : 236) + 'px;width:' + nf(W / ck) + 'px;transform:scale(' + ck + ');transform-origin:0 0">' + EventCarousel({ size: m ? 'm' : 'd', events: EVENTS.concat(ARCHIVE), live: true }) + '</div>';
  const chead = m
    ? abs(20, 100, typeBlock(["WHAT'S", 'HAPPENING?'], 'display-lg-m', 'font-size:46px', ' data-l="ch"'))
    : abs(80, 118, SectionHeader({ index: '06', label: "What's happening", total: '09' }), 'width:1280px" data-l="chh') + abs(76, 146, typeBlock(["WHAT'S HAPPENING?"], 'display-md', '', ' data-l="ch"')) +
      abs(1010, 150, '<p class="body-lg rb-body" data-l="cb" style="width:350px">Pick a night. Registration is one Google Form away.</p><p class="rb-serif serif-aside" style="margin-top:8px;color:var(--mustard-300)">Bring a friend. Or make one there.</p>');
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
  /* card rectangle in artboard px, measured from the live carousel */
  function cardRect(r, i) {
    const cards = r.querySelectorAll('.rb-ecard'), c = cards[i]; if (!c) return [0, 0, W, H];
    const rr = r.getBoundingClientRect(), k = rr.width / W || 1, b = c.getBoundingClientRect();
    return [(b.left - rr.left) / k, (b.top - rr.top) / k, b.width / k, b.height / k];
  }
  /* the card he steps out of: the one the visitor left in view */
  function viewCard(r) {
    const tr = r.querySelector('.rb-carousel-track'); if (!tr) return 0;
    const c0 = tr.querySelector('.rb-ecard'), stepW = (c0 ? c0.offsetWidth : 520) + (m ? 14 : 24);
    return clamp(Math.round(tr.scrollLeft / stepW), 0, tr.querySelectorAll('.rb-ecard').length - 1);
  }
  return {
    name: 'fest', theme: 'dark', len: WORLD_LEN.fest * (m ? 0.85 : 1), w: W, h: H, html: html,
    beats: [['06', 'Explore', 0, 0.4], ['07', 'Events', 0.4, 0.52], ['08', 'Out of the card', 0.52, 1]],
    update: function (r, p) {
      const camx = camF(p);
      if (!r.__liveCards) { r.__liveCards = cardPerformers(r); r.__liveCards(0); }
      setT($l(r, 'far'), { x: -0.35 * camx, o: seg(p, 0.005, 0.07) * (1 - 0.5 * seg(p, 0.36, 0.42)) });
      const dash = r.querySelector('[data-l="dash"]'); if (dash) dash.setAttribute('transform', 'translate(' + nf(-(camx % (m ? 26 : 40))) + ',0)');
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
      const ob = function (n) { return r.querySelector('[data-ob="' + n + '"]'); }, pc = function (q) { return r.querySelector('[data-pc="' + q + '"]'); };
      const vis = function (el, on) { if (el) el.style.opacity = on ? 1 : 0; };
      const micT = seg(p, 0.04, 0.13), sw = r.querySelector('[data-l="swing"]');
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
      const dT = seg(p, 0.19, 0.235), dg = r.querySelector('[data-l="dandiya"]');
      if (dg) {
        dg.style.opacity = dT > 0 && dT < 1 ? 1 : 0;
        const dl = r.querySelector('[data-l="dl"]'), dr = r.querySelector('[data-l="dr"]');
        if (dl) dl.setAttribute('transform', 'translate(' + nf(lerp(-W * 0.3, W * 1.2, dT)) + ',' + nf(H * 0.62) + ') rotate(' + nf(lerp(-70, 50, dT)) + ')');
        if (dr) dr.setAttribute('transform', 'translate(' + nf(lerp(W * 1.3, -W * 0.2, dT)) + ',' + nf(H * 0.55) + ') rotate(' + nf(lerp(70, -50, dT)) + ')');
      }
      /* the gamer, first seen by the controller */
      perform(r, 'gm', 'gamer', GMK, p, { dx: GM[0], dy: GM[1] });
      const gmL = pups(r).gm; if (gmL) gmL.place(GM[0], GM[1], GM[2], -1, seg(p, 0.25, 0.28) * (1 - seg(p, 0.34, 0.38)));
      setT($l(r, 'ec'), {}); const ec = r.querySelector('[data-l="ec"]'); if (ec) ec.style.opacity = seg(p, 0.06, 0.1) * (1 - seg(p, 0.3, 0.34));
      const h6 = r.querySelector('[data-l="h6"]'); if (h6) h6.style.opacity = seg(p, 0.01, 0.05) * (1 - seg(p, 0.33, 0.37));
      /* the carousel: the last pixel burst rebuilds as the first card, the others slide in after it.
         0.50 is the Events stop: everything has landed, transforms are cleared, the carousel is live. */
      const car = r.querySelector('[data-l="car"]'), cards = r.querySelectorAll('.rb-ecard'), cui = r.querySelector('.rb-carousel-ui');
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
      const ch = r.querySelector('[data-l="ch"]'); revealLines(r, '[data-l="ch"]', p, 0.4, 0.46, 0); if (ch) ch.style.opacity = chOut;
      const cb = r.querySelector('[data-l="cb"]'); if (cb) cb.parentNode.style.opacity = seg(p, 0.43, 0.48) * chOut;
      const chh = r.querySelector('[data-l="chh"]'); if (chh) chh.style.opacity = seg(p, 0.4, 0.44) * chOut;
      /* out: he steps out of the card that was in view, into the morning, and the cream wash takes the frame */
      const rc = cardRect(r, vc), ox0 = rc[0] + rc[2] * 0.5, dir = PX.fr >= ox0 ? 1 : -1;
      const OUT = [
        { p: 0.56, x: ox0, y: rc[1] + rc[3] * 0.62, s: S * 0.45, f: dir, o: 1, pose: 'f-walk-open', pack: 'hand', walk: { dist: 3 * walkCycle('fresher', 0.3), slump: 0.3, exit: true, phase: 0.1 } },
        { p: 0.9, x: PX.fr, y: gy, s: S, ease: 'cruiseIn' },
        { p: 0.91, pose: 'f-walk-open', walk: { dist: 0.5 * walkCycle('fresher', 0.3), slump: 0.3, enter: true, exit: true, phase: 0.1 } },
        { p: 1, x: PX.fr + 0.0001, ease: 'linear' }
      ];
      const outP = pups(r).out;
      if (p >= 0.56) perform(r, 'out', 'fresher', OUT, p); else if (outP) outP.place(0, 0, 1, 1, 0);
      setDissolve(r, '[data-l="wash"]', seg(p, 0.72, 1) * 1.02);
    }
  };
}

/* ════════ WORLD D · THE STEPS (golden hour) ════════
   Every member of the cast is a live rig with a track:
     belong      the group forms: two already waiting, the senior and the dancer arrive from one side, the muse from the other
     memories    the photographer steps out; four flashes, four reactions (the laugh · the party · garba · the gang), four photos
     community   they shuffle in around him; the labels flicker in and leave
     strangers   the others walk down to the step, turn and sit; he becomes the Beat 01 figure again, a gap left in the row
     stories     the senior turns and pats the seat, the muse shuffles over, he walks up, drops his bag, sits; an arm round him; the photo */
function worldSteps(m) {
  const W = m ? 390 : 1440, H = m ? 844 : 900, gy = m ? 724 : 792, G = m ? 1.22 : 1.95;
  const c = campus(m, { gold: true, empty: true }), cx = c.cx, hz = c.hz;
  const HERO = m ? [268, 1050, 2.55] : [1150, 1130, 4.2];                    /* the Beat 01 spot */
  const CAST = ['dancer', 'senior', 'fresher', 'muse', 'gamer', 'lens'];      /* left → right, the same order as the seats */
  const WX = m ? { dancer: -40, senior: 92, fresher: 195, muse: 300, gamer: 410, lens: 500 } : { dancer: 470, senior: 620, fresher: 790, muse: 960, gamer: 1110, lens: 1260 };
  const CX = m ? { dancer: 0, senior: 100, fresher: 195, muse: 292, gamer: 388, lens: 470 } : { dancer: 520, senior: 660, fresher: 800, muse: 950, gamer: 1090, lens: 1230 };
  const LAB = { senior: 'Seniors', muse: 'Music', dancer: 'Culture', gamer: 'Esports', lens: 'Media' };
  const SEAT = m ? { y: 790, s: 1.3, x: [-5, 95, 195, 295, 395, 495] } : { y: 875, s: 2.1, x: [620, 730, 840, 950, 1060, 1170] };
  const SX = {}; CAST.forEach(function (ch, i) { SX[ch] = SEAT.x[i]; });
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
    const K = [{ p: 0.25 }];                                                      /* the Belong stop holds until the next gesture */
    F1.forEach(function (t, k) { K.push({ p: t - 0.016, x: k === 3 && ch === 'senior' ? x + (m ? 30 : 60) : x, f: k === 3 && ch === 'senior' ? 1 : f, pose: react(k, ch), ease: k === 3 ? 'inOut' : 'back', face: k === 0 ? 'laugh' : undefined }); K.push({ p: t + 0.008, pose: react(k, ch) }); });
    K.push({ p: 0.445, pose: react(3, ch) });                                   /* held through the Memories stop */
    return K;
  }
  function seatKeys(ch, from, i) {  /* strangers: down to the step (walking toward us), turn, sit */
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
  const T = {};
  T.dancer = [{ p: 0, x: m ? -260 : -230, y: gy + lane('dancer'), s: laneS('dancer'), f: 1, pose: 'stand-side', o: 1 }, { p: 0.012, pose: 'stand-side', walk: { enter: true } }, { p: 0.2, x: WX.dancer, pose: 'stand-side', ease: 'cruiseOut' }, { p: 0.215, pose: 'd-stand', face: 'grin', ease: 'inOut', glance: 0.4 }]
    .concat(memKeys('dancer', WX.dancer, 1))
    .concat([{ p: 0.455, pose: 'stand-side' }, { p: 0.46, pose: 'stand-side', walk: {} }, { p: 0.51, x: CX.dancer, pose: 'stand-side', ease: 'cruise' }, { p: 0.525, pose: CP.dancer, f: CF.dancer, ease: 'inOut', glance: 0.5 }])
    .concat(seatKeys('dancer', CX.dancer, 0));
  T.senior = [{ p: 0, x: m ? -200 : -170, y: gy + lane('senior'), s: laneS('senior'), f: 1, pose: 's-walk-on' }, { p: 0.02, pose: 's-walk-on', walk: { enter: true, looks: [[0.02, -0.4], [0.12, -0.4], [0.17, 0]] } }, { p: 0.19, x: WX.senior, pose: 's-stop', ease: 'cruiseOut' },
    { p: 0.21, pose: 's-stand', face: 'grin', ease: 'inOut', glance: 0.3 }]
    .concat(memKeys('senior', WX.senior, 1))
    .concat([{ p: 0.45, x: WX.senior + (m ? 30 : 60), pose: 's-arm-around' }, { p: 0.47, x: CX.senior, pose: 's-weight', f: 1, ease: 'inOut' }, { p: 0.525, pose: CP.senior, f: CF.senior, ease: 'inOut', glance: 0.35, idle: { talk: 1200 } }])
    .concat(seatKeys('senior', CX.senior, 1))
    .concat([{ p: 0.8, pose: 'sit-back', y: SEAT.y, s: SEAT.s }, { p: 0.815, pose: 'sit-back-turn', ease: 'back' },                      /* turns: he sees him standing there */
      { p: 0.835, pose: 'sit-back-pat', ease: 'inOut' }, { p: 0.855, pose: 'sit-back-pat', ease: 'soft' }, { p: 0.87, pose: 'sit-back-save' },  /* pats the space: "sit" */
      { p: 0.905, pose: 'sit-back-save' }, { p: 0.92, pose: 'sit-back-hug', ease: 'back', idle: { laugh: true } }]);                     /* an arm round him */
  T.muse = [{ p: 0, x: m ? 520 : 1650, y: gy + lane('muse'), s: laneS('muse'), f: -1, pose: 'stand-side' }, { p: 0.03, pose: 'stand-side', walk: { enter: true } }, { p: 0.2, x: WX.muse, pose: 'stand-side', ease: 'cruiseOut' },
    { p: 0.215, pose: 'm-stand', f: -1, ease: 'inOut', idle: { groove: true } }]
    .concat(memKeys('muse', WX.muse, -1))
    .concat([{ p: 0.47, x: CX.muse, pose: CP.muse, f: CF.muse, ease: 'inOut', idle: { groove: true } }])
    .concat(seatKeys('muse', CX.muse, 3))
    .concat([{ p: 0.8, y: SEAT.y, s: SEAT.s, pose: 'sit-back' }, { p: 0.82, pose: 'sit-back' }, { p: 0.845, x: SX.muse + (m ? 6 : 12), pose: 'sit-back-scoot', ease: 'inOut' }, { p: 0.865, pose: 'sit-back', ease: 'soft' },   /* shuffles over */
      { p: 0.905, pose: 'sit-back' }, { p: 0.92, pose: 'sit-back-hugL', ease: 'back' }]);
  T.gamer = [{ p: 0, x: WX.gamer, y: gy + lane('gamer'), s: laneS('gamer'), f: -1, pose: 'g-phone' }, { p: 0.12, pose: 'g-phone' }, { p: 0.15, pose: 'g-wave-far', face: 'grin', ease: 'back' }, { p: 0.2, pose: 'g-wave-far' }, { p: 0.225, pose: 'g-stand', ease: 'inOut', glance: -0.4 }]
    .concat(memKeys('gamer', WX.gamer, -1))
    .concat([{ p: 0.47, x: CX.gamer, pose: CP.gamer, f: CF.gamer, ease: 'inOut' }])
    .concat(seatKeys('gamer', CX.gamer, 4))
    .concat([{ p: 0.8, y: SEAT.y, s: SEAT.s, pose: 'sit-back' }, { p: 0.86, pose: 'sit-back-lean', ease: 'inOut' }]);
  T.lens = [{ p: 0, x: WX.lens, y: gy + lane('lens'), s: laneS('lens'), f: -1, pose: 'p-check' }, { p: 0.13, pose: 'p-check' }, { p: 0.16, pose: 'p-lift', ease: 'inOut' }, { p: 0.19, pose: 'p-shoot', ease: 'back' }, { p: 0.225, pose: 'p-check', ease: 'inOut' },
    { p: 0.249 }, { p: 0.258, pose: 'stand-side', f: 1, ease: 'inOut' }, { p: 0.26, pose: 'stand-side', walk: {} }, { p: 0.276, x: WX.lens + (m ? 40 : 80), pose: 'stand-side', ease: 'cruise' },     /* steps out to frame them */
    { p: 0.283, pose: 'p-lift', f: -1, ease: 'inOut' }, { p: 0.29, pose: 'p-shoot', ease: 'back', glance: 0 }, { p: 0.44, pose: 'p-shoot' },
    { p: 0.47, x: CX.lens, pose: CP.lens, f: CF.lens, ease: 'inOut' }]
    .concat(seatKeys('lens', CX.lens, 5))
    .concat([{ p: 0.8, y: SEAT.y, s: SEAT.s, pose: 'sit-back' }, { p: 0.928, pose: 'sit-back' }, { p: 0.942, pose: 'sit-back-photo', ease: 'back' }]);   /* the last photo */
  T.fresher = [{ p: 0, x: WX.fresher - (m ? 70 : 90), y: gy + lane('fresher'), s: laneS('fresher'), f: 1, pose: 'f-walk-open', pack: 'hand', walk: { enter: true, slump: 0.25 } }, { p: 0.07, x: WX.fresher, pose: 'stand-side', ease: 'cruiseOut' },
    { p: 0.085, pose: 'f-open', look: -0.5, face: 'grin', ease: 'inOut' }, { p: 0.14, look: -0.4 }, { p: 0.17, look: 0.45 }, { p: 0.205, look: 0.3 }, { p: 0.225, pose: 'f-laugh', look: 0, face: 'laugh', ease: 'back' }, { p: 0.245, pose: 'f-open', face: 'grin', glance: -0.4 }]
    .concat(memKeys('fresher', WX.fresher, 1))
    .concat([{ p: 0.47, x: CX.fresher, pose: CP.fresher, f: CF.fresher, ease: 'inOut', glance: 0.4 },
      { p: 0.62, pose: CP.fresher }, { p: 0.632, pose: 'stand', walk: { front: true, dist: m ? 130 : 230, pack: 'hand' } },                                /* walks toward us… */
      { p: 0.72, x: HEROF[0], y: HEROF[1], s: HEROF[2], pose: 'stand', ease: 'cruise' }, { p: 0.735, pose: 'stand-side', ease: 'inOut' },
      { p: 0.752, pose: 'stand-back', ease: 'inOut' }, { p: 0.775, pose: 'stand-back', look: 0.25, glance: 0.3 },                                  /* …and turns to face the step: Beat 01 again */
      { p: 0.81, pose: 'stand-back', look: 0.2 }, { p: 0.822, pose: 'stand-back', look: 0, walk: { back: true, dist: 4 * 46, slump: 0.1, pack: 'hand' } },  /* he walks up to the gap */
      { p: 0.88, x: SEAT.x[2], y: SEAT.y, s: SEAT.s, pose: 'stand-back', ease: 'cruise' },
      { p: 0.89, pose: 'sit-back-down', pack: 'off', ease: 'soft' }, { p: 0.903, pose: 'sit-back-look', face: 'grin', ease: 'inOut' }, { p: 0.92, pose: 'sit-back', ease: 'soft' }]);
  /* memories: four photos from her camera */
  const MEM = [{ title: 'Week one', meta: 'The laugh', kind: 'connect', ratio: '4/5' }, { title: 'Freshers Party', meta: '34 photos', kind: 'party', ratio: '4/5' }, { title: 'Garba Night', meta: 'The circle', kind: 'garba', ratio: '4/5' }, { title: 'The gang', meta: 'Arm round', kind: 'gang', ratio: '4/5' }];
  const mem = MEM.map(function (it, k) { return '<div class="rb-memcard' + (m ? ' is-m' : '') + '" data-mem="' + k + '" role="button" tabindex="-1" aria-label="Open photo: ' + esc(it.title) + ', ' + esc(it.meta) + '" style="width:' + (m ? 170 : 250) + 'px;opacity:0">' + MediaCard({ item: it, rot: 0 }) + '</div>'; }).join('');
  const SLOT = m ? { x: [106, 284, 106, 284], y: [424, 438, 652, 666], r: [-3, 2, 2.5, -2], s: 0.86 } : { x: [576, 804, 1032, 1260], y: [552, 570, 556, 572], r: [-4, 2.5, -2, 3.5], s: 0.8 };
  const veil = '<div class="rb-layer" data-l="veil" style="z-index:33;pointer-events:none;opacity:0;background:linear-gradient(to bottom, transparent ' + (m ? '30%' : '38%') + ', var(--cream-50) ' + (m ? '46%' : '62%') + ')"></div>';
  const labs = Object.keys(LAB).map(function (k) { return '<span class="rb-wlabel rb-glass" data-lab="' + k + '" style="opacity:0"><i style="width:7px;height:7px;background:var(--highlight);display:inline-block"></i><span class="meta">' + LAB[k] + '</span></span>'; }).join('');
  const sky = (m ? '' : gridLines(W, m)) + blob(m ? 80 : 1300, m ? 220 : 170, m ? 60 : 120, 'mustard-300', 0.5) +
    svgL(W, H, '<g data-l="sunA">' + haloSVG(cx, m ? 440 : 450, m ? 230 : 380, 'mustard-500', 0.85) + '</g><g data-l="sunB" style="opacity:0">' + haloSVG(cx, m ? 520 : 560, m ? 250 : 420, 'terracotta-500', 0.75) + '</g>' + ringsSVG(cx, m ? 440 : 450, m ? [140, 190, 240] : [230, 300, 380], 'line', 1));
  const ground = svgL(W, H, rect(0, hz, W, H - hz, 0, 'cream-300') + rect(0, hz, W, 2, 0, 'forest-950', 'opacity:.18'));
  const lawn = svgL(W, H, '<g data-l="lawn">' + [0, 1, 2, 3, 4, 5, 6].map(function (q) { const x = (m ? 40 : 120) + q * (m ? 240 : 480); return lampLit(x, gy - 8, m ? 120 : 190) + bush(x + (m ? 90 : 200), gy - 2, m ? 0.7 : 1.1, 'forest-400') + tree(x + (m ? 150 : 330), gy - 2, m ? 0.6 : 1, { leaf: 'forest-600', leaf2: 'forest-400' }); }).join('') + '</g>');
  const step = svgL(W, H, '<g data-l="step">' + stepsBand(m ? -10 : 520, m ? 712 : 760, m ? W + 20 : 960, H) + '</g>' + '<g data-l="spark">' + haloSVG(SEAT.x[2], SEAT.y - (m ? 150 : 250), m ? 40 : 70, 'mustard-300', 0.9) + star4(SEAT.x[2], SEAT.y - (m ? 150 : 250), m ? 12 : 20, 'mustard-500') + '</g>');
  const TB = function (cls, lines, x, y, attr, st) { return abs(x, y, typeBlock(lines, cls, st || '', ' data-l="' + attr + '"')); };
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
    ? abs(20, 250, '<div data-l="ua" style="opacity:0">' + Button({ label: 'Open the archive', variant: 'glass', size: 'sm', attrs: ' data-rb-archive="1"' }) + '</div>') +
      abs(20, 240, '<div data-l="uc" style="opacity:0;width:350px"><p class="body-sm rb-body" style="margin-bottom:12px">Rubaru is a way in to every circle on campus.</p>' + Button({ label: 'Join the WhatsApp community', size: 'sm' }) + '</div>') +
      abs(20, 350, '<div data-l="uj" style="opacity:0">' + '<div class="rb-ctas">' + Button({ label: 'Join Rubaru' }) + '</div><div style="margin-top:14px">' + BrandLine({}) + '</div></div>')
    : abs(80, 420, '<div data-l="ua" style="opacity:0;width:330px"><p class="rb-serif serif-aside" style="margin-bottom:6px">What happened here stays here. Sort of.</p><div style="margin-top:14px">' + Button({ label: 'Open the archive', variant: 'glass', size: 'sm', attrs: ' data-rb-archive="1"' }) + '</div></div>') +
      abs(80, 430, '<div data-l="uc" style="opacity:0;width:420px"><p class="body-lg rb-body" style="margin-bottom:18px">Rubaru is not one club. It is a way in to all of them.</p><div class="rb-ctas">' + Button({ label: 'Join the WhatsApp community' }) + Button({ label: 'Instagram', variant: 'outline' }) + '</div></div>') +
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
      if (far) far.style.transform = 'translate(' + nf(fx + (1 - fk) * cx) + 'px,' + nf(fy + (1 - fk) * hz) + 'px) scale(' + nf(fk) + ')';
      const sun = seg(p, 0.66, 0.9), sa = r.querySelector('[data-l="sunA"]'), sb = r.querySelector('[data-l="sunB"]'); if (sa) sa.style.opacity = 1 - sun; if (sb) sb.style.opacity = sun;
      setT($l(r, 'px'), { o: seg(p, 0.66, 0.74) });
      const stl = $l(r, 'step'); if (stl) { stl.style.opacity = seg(p, 0.64, 0.7); setT(stl, { x: (1 - pk) * PB[0], y: (1 - pk) * PB[1] + (m ? 60 : 120) * (1 - ease(seg(p, 0.62, 0.72))), s: pk }); }
      pullL($l(r, 'hero'), pk);
      /* ── the cast ── */
      const AC = {};
      CAST.forEach(function (ch) { AC[ch] = perform(r, 'a-' + ch, ch, T[ch], p, { oMul: ch === 'fresher' && p < 0.05 ? 0 : 1 }); });
      rustle(r, null, CAST.map(function (ch) { const A = AC[ch]; return A && { x: A.x, walk: A.P.walk }; }), 0, p);
      /* the backpack: carried, then dropped on the step */
      const dropT = seg(p, 0.885, 0.9);
      place(r, 'bag', SEAT.x[2] + (m ? 10 : 22), SEAT.y + (m ? 18 : 12) - (1 - eo(dropT)) * (m ? 40 : 80), 1, p >= 0.885 ? 1 : 0);
      const sp = r.querySelector('[data-l="spark"]'); if (sp) sp.style.opacity = seg(p, 0.76, 0.8) * (1 - seg(p, 0.87, 0.89));
      /* ── type ── */
      const hd = r.querySelector('[data-l="hd"]'); if (hd) hd.style.opacity = 1 - seg(p, 0.24, 0.27);
      revealLines(r, '[data-l="tb"]', p, 0.18, 0.24, 0); const tb = r.querySelector('[data-l="tb"]'); if (tb) tb.style.opacity = 1 - seg(p, 0.26, 0.29);
      const q1 = r.querySelector('[data-l="q1"]'); if (q1) setT(q1, { o: seg(p, 0.04, 0.08) * (1 - seg(p, 0.26, 0.29)), y: 12 * (1 - seg(p, 0.04, 0.08)) });
      revealLines(r, '[data-l="tm"]', p, 0.29, 0.34, 0.04); const tm = r.querySelector('[data-l="tm"]'); if (tm) tm.style.opacity = 1 - seg(p, 0.45, 0.48);
      revealLines(r, '[data-l="tc"]', p, 0.5, 0.55, 0.02); const tc = r.querySelector('[data-l="tc"]'); if (tc) tc.style.opacity = 1 - seg(p, 0.62, 0.65);
      revealLines(r, '[data-l="ta"]', p, 0.68, 0.74, 0.05);
      revealLines(r, '[data-l="tz"]', p, 0.962, 0.985, 0.012);
      const q2 = r.querySelector('[data-l="q2"]'); if (q2) setT(q2, { o: seg(p, 0.955, 0.97), y: 12 * (1 - seg(p, 0.955, 0.97)) });
      const ua = r.querySelector('[data-l="ua"]'), uc = r.querySelector('[data-l="uc"]'), uj = r.querySelector('[data-l="uj"]'), ub = r.querySelector('[data-l="ub"]');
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
        const t0 = F1[k], el = r.querySelector('[data-mem="' + k + '"]'); fl = Math.max(fl, bump(p, t0, t0 + 0.012));
        if (!el) continue;
        const a = seg(p, t0, t0 + 0.012), b = seg(p, t0 + 0.016, t0 + 0.03), cw = m ? 170 : 250, ch2 = cw * 1.42;
        const mid = m ? [195, 430] : [720, 548], slot = [SLOT.x[k], SLOT.y[k]], corner = m ? [300, 120] : [1250, 170];
        let X = lerp(camPt[0], mid[0], eo(a)), Y = lerp(camPt[1], mid[1], eo(a)), sc = lerp(0.12, 1, eo(a)), rt = 0;
        if (b > 0) { X = lerp(mid[0], slot[0], ease(b)); Y = lerp(mid[1], slot[1], ease(b)); sc = lerp(1, SLOT.s, ease(b)); rt = SLOT.r[k] * ease(b); }
        const ct2 = ease(seg(p, 0.46, 0.5)); if (ct2 > 0) { X = lerp(slot[0], corner[0] + k * 5, ct2); Y = lerp(slot[1], corner[1] - k * 4, ct2); sc = lerp(SLOT.s, 0.3, ct2); rt = lerp(SLOT.r[k], [-6, 4, -3, 7][k], ct2); }
        el.style.transform = 'translate(' + nf(X - cw / 2) + 'px,' + nf(Y - ch2 / 2) + 'px) scale(' + nf(sc) + ') rotate(' + nf(rt) + 'deg)';
        el.style.opacity = p >= t0 ? nf(1 - seg(p, 0.47, 0.51)) : 0;
        el.tabIndex = memLive ? 0 : -1;
      }
      /* community labels flicker in and leave, only the people stay */
      let linesG = r.querySelector('[data-l="lines"]'), ls = '';
      Object.keys(LAB).forEach(function (kk, q) {
        const e = r.querySelector('[data-lab="' + kk + '"]'); if (!e) return;
        const on = p > 0.52 && p < 0.6 ? (Math.floor(p * 900 + q * 2) % 5 !== 0 || p > 0.545 ? 1 : 0) : 0;
        const lx = CX[kk] + (m ? -10 : -40), ly = gy - (m ? 250 : 420) + (q % 2) * (m ? 22 : 40);
        e.style.left = nf(lx) + 'px'; e.style.top = nf(ly) + 'px'; e.style.opacity = on;
        if (on) ls += '<path d="M' + nf(lx + 14) + ',' + nf(ly + 30) + 'L' + nf(CX[kk]) + ',' + nf(gy - (m ? 150 : 300)) + '"' + ST('line-strong', 1) + '/>';
      });
      if (linesG) linesG.innerHTML = ls;
      /* the flash: memories, and the last photo */
      fl = Math.max(fl, bump(p, 0.945, 0.962) * 1.1);
      const fe = r.querySelector('[data-l="flash"]'); if (fe) fe.style.opacity = Math.min(0.8, fl);
    }
  };
}
