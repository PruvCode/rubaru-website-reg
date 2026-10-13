import { campus, ease, foliage, haloSVG, icon, pixelDissolve, pixelEdge, pixels, puppetSVG, ringsSVG, seg, star4, walkerSVG } from '@rubaru/art';
import { BrandLine, Button, Chip, SectionHeader } from '@rubaru/ui';
import { $l, $q, $qa, setT } from '../dom/refs';
import { L, abs, blob, gridLines, svgL, typeBlock } from '../scene/markup';
import { WORLD_LEN } from './lengths';
import { perform, walkerAt } from '../puppets/perform';
import { setDissolve } from '../dom/dissolve';

/* ════════ WORLD A · THE GATE ════════ */
export function worldGate(m) {
  const W = m ? 390 : 1440, H = m ? 844 : 900, c = campus(m), cx = c.cx, hz = c.hz;
  const hx = m ? 268 : 1150, hy = m ? 1050 : 1130, hs = m ? 2.55 : 4.2;
  /* the fresher is a live rig (back view: the head turns through side views when he looks around) */
  const hero = puppetSVG('fr', 'fresher', { views: ['back'], x: hx, y: hy, s: hs });
  const sky = (m ? '' : gridLines(W, m)) + blob(m ? 330 : 1260, m ? 300 : 190, m ? 70 : 130, 'terracotta-300', 0.55) +
    svgL(W, H, '<g class="rb-drift">' + haloSVG(cx, 470, m ? 250 : 430, 'mustard-500', 0.85) + '</g>' + ringsSVG(cx, 470, m ? [150, 205, 260] : [270, 350, 440], 'line', 1) + star4(m ? 330 : 1340, m ? 380 : 330, m ? 8 : 12, 'mustard-500'));
  /* students who cross between him and the gate during the walk-in (live walkers: planted feet) */
  const XS: Array<[number, number, number, number, string]> = [[m ? -60 : -120, m ? 700 : 735, m ? 1.05 : 1.55, 1, 'stranger'], [m ? 460 : 1580, m ? 660 : 700, m ? 0.9 : 1.3, -1, 'stranger3'], [m ? -90 : -260, m ? 640 : 672, m ? 0.75 : 1.05, 1, 'stranger2']];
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
    ? abs(20, 98, typeBlock(['NEW', 'HERE?'], 'display-hero-m')) + abs(20, 290, '<p class="meta rb-eyebrow">Unofficial community · IIIT Kalyani</p>') + abs(20, 312, '<p class="body-sm rb-body" style="width:300px">That is where every story starts. Meet seniors, find your thing, find your people.</p>')
    : abs(80, 118, SectionHeader({ index: '01', label: 'New here?', total: '09' }), 'width:1280px') +
      abs(74, 168, typeBlock(['NEW', 'HERE?'], 'display-hero', 'font-size:204px')) +
      abs(80, 528, '<p class="meta rb-eyebrow">Rubaru — an unofficial community of IIIT Kalyani</p>') +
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
    /* hook groups that never animate themselves (their animated children are the live elements) */
    staticHooks: ['[data-l="people"]'],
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
