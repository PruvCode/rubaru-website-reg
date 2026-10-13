/* ── 02 the cast (v2, locked 2026-10-07): expressive editorial characters ─────────────────────────────────
   70% geometric construction · 20% silhouette · 10% signature detail.
   Units: the Fresher is ~205 tall, feet on y = 0. Every character has its own
   proportions, posture, clothing silhouette, hair silhouette and one signature
   accessory, so they read apart even filled solid black.
   Views: front · three (3/4, facing right) · side (facing right) · back.
   Limbs are tapered two-segment shapes (not tubes); joints are circles.        */

const BASE = { thigh: 46, shin: 45, ankle: 6, torso: 58, neck: 6, upper: 32, fore: 29 };

/* ── hair & headwear (head-local: head centre 0,0) ── */
function hp(d, c, ex) { return path(d, c, ex); }
const HAIR2 = {
  /* F01 · messy mop: one silhouette of pointed locks swept to one side, a fringe that falls over the forehead,
     one sheen shape. Readable as his even filled black. */
  messy: function (v, h, H) {
    const sh = 'hair-sheen', S = function (d, dx, k) { return d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, function (m0, x, y) { return nf(+x * (k || 1) + (dx || 0)) + ',' + y; }); };
    if (v === 'back') {
      return hp('M-17,2C-19,-6 -19,-14 -15,-19L-17.5,-24C-11,-26 -6,-28 0,-28L2,-32.5C6,-28 11,-27 15,-22L19.5,-23.5C18,-17 19.5,-10 17.5,-3C17.5,4 15,8 12,11L9.5,7.5L6.5,12L2.5,8.5L-1.5,12L-5,8L-9,11L-12,7.5C-15,7 -17,5 -17,2Z', h) +
        hp('M-9,-19C-5,-24 3,-25 8,-22C3,-21 -2,-20 -6,-16Z', sh);
    }
    if (v === 'side') {
      return hp('M-17,7C-19.5,0 -20,-8 -17,-14L-21.5,-17C-16,-21.5 -12,-25 -6,-26L-6.5,-31.5C-1,-28 4,-28.5 8,-26L13,-30.5C13.5,-25 16,-21 17,-16.5L22.5,-14.5C18.5,-12 17.5,-9.5 16.5,-7L17,-4.5C14,-8 11,-9.5 8,-10L7,-5C5,-8 2,-9 -1,-8.5C-4,-6 -6,-2 -7,3C-8,6 -10,8 -12,9Z', h) +
        hp('M-12,-18C-8,-23 0,-25 6,-23C1,-22 -4,-20 -8,-16Z', sh);
    }
    const dx = v === 'three' ? -1.5 : 0, k = v === 'three' ? 0.96 : 1;
    return hp(S('M-17,-1C-20,-6 -21,-12 -18,-16L-21.5,-18C-18.5,-21.5 -16,-24 -12,-25.5L-12.5,-30C-8.5,-28.5 -4.5,-29.5 0,-28.5L3,-32.5C6,-29.5 10,-28.5 13.5,-26.5L19,-27.5C18,-23.5 20,-19.5 19,-14.5L22.5,-11.5C19.5,-9.5 18,-5.5 17,-2C15,-8 13,-10.5 11,-11.5L11.5,-6C9,-9 7,-11 4,-12.5L3.5,-6.5C1,-9.5 -1,-11.5 -4,-12.5L-6,-7C-8,-10.5 -11,-11.5 -13,-10.5L-15,-4.5C-16,-5 -16.6,-3.5 -17,-1Z', dx, k), h) +
      hp(S('M-12,-20C-8,-24.5 -2,-25.5 3.5,-24C-2,-22.5 -7,-20.5 -10,-17Z', dx, k), sh);
  },
  /* S01 · swept-up quiff with faded sides: tall, confident. The fade (sides, nape) is the hair ink at half strength */
  quiff: function (v, h, H) {
    let o = '', sh = 'hair-sheen', fade = 'opacity:.5';
    if (v === 'back') {
      o += hp('M-16,-2C-17,-16 -10,-21 0,-21C10,-21 17,-16 16,-2C15.5,2 14,5 12,7L-12,7C-14,5 -15.5,2 -16,-2Z', h);
      o += hp('M-12,7L12,7C10,10 6,12 0,12C-6,12 -10,10 -12,7Z', h, fade);
      o += hp('M-12,-15C-10,-27 10,-30 13,-16C6,-20 -4,-20 -12,-15Z', h) + hp('M-7,-21C-3,-26 5,-26 9,-22C4,-23 -2,-23 -7,-21Z', sh);
    } else if (v === 'side') {
      o += hp('M-16,6C-18,-6 -14,-17 -4,-20C4,-22 12,-21 15,-16L13,-12C8,-12 2,-11 -2,-8C-5,-4 -6,2 -8,9Z', h);
      o += hp('M-8,9C-6,2 -5,-4 -2,-8L-1,-1C-3,3 -4,6 -5,9Z', h, fade);
      o += hp('M-6,-19C-4,-30 10,-35 22,-28C19,-24 16,-20 13,-17C8,-20 0,-20 -6,-19Z', h) + hp('M-2,-24C2,-30 12,-32 19,-28C12,-28 5,-27 -2,-24Z', sh);
    } else {
      const s = v === 'three' ? 3 : 0;
      o += hp('M-16.5,-2C-17,-12 -13,-19 -4,-21C4,-22 12,-20 16.5,-3L14,-6C11,-11 6,-12 0,-12C-6,-12 -11,-10 -14,-4Z', h);
      o += hp('M-16.6,-3C-16.9,1 -16.4,4 -15.2,6.5L-13.6,4.5C-14,1 -14,-2 -13.4,-5Z', h, fade) + (v === 'three' ? '' : hp('M16.6,-3C16.9,1 16.4,4 15.2,6.5L13.6,4.5C14,1 14,-2 13.4,-5Z', h, fade));
      o += hp('M' + (-12 + s) + ',-17C' + (-10 + s) + ',-31 ' + (10 + s) + ',-35 ' + (16 + s) + ',-22C' + (12 + s) + ',-16 ' + (4 + s) + ',-14 ' + (-2 + s) + ',-13C' + (-6 + s) + ',-13 ' + (-10 + s) + ',-14 ' + (-12 + s) + ',-17Z', h);
      o += hp('M' + (-7 + s) + ',-25C' + (-3 + s) + ',-31 ' + (7 + s) + ',-33 ' + (12 + s) + ',-27C' + (6 + s) + ',-28.5 ' + (0 + s) + ',-28 ' + (-7 + s) + ',-25Z', sh);
      o += '<path d="M' + (2 + s) + ',-14C' + (4 + s) + ',-19 ' + (8 + s) + ',-22 ' + (12 + s) + ',-23"' + ST(sh, 1) + '/>';
    }
    return o;
  },
  /* C01 · big curly cloud */
  cloud: function (v, h, H) {
    const pts = v === 'side' ? [[-14, -6, 11], [-6, -16, 12], [6, -17, 11], [14, -11, 8], [-17, 6, 9], [-10, 12, 7]]
      : v === 'back' ? [[-16, -6, 11], [-7, -16, 12], [7, -16, 12], [16, -6, 11], [-18, 7, 9], [18, 7, 9], [0, -4, 15], [-8, 12, 8], [8, 12, 8]]
        : [[-17, -4, 10], [-9, -15, 11.5], [3, -18, 12], [14, -12, 10.5], [19, -1, 8.5], [-19, 7, 7.5], [19, 9, 7]];
    const s = v === 'three' ? -2 : 0;
    return pts.map(function (c) { return circ(c[0] + s, c[1], c[2], h); }).join('') + (v === 'back' ? '' : '<path d="M' + (-14 + s) + ',-9Q' + (-11 + s) + ',-15 ' + (-5 + s) + ',-16M' + (0 + s) + ',-21Q' + (5 + s) + ',-24 ' + (10 + s) + ',-21"' + ST('hair-sheen', 1.8) + '/>');
  },
  /* C02 · sleek centre part + long braid with a flower */
  braid: function (v, h, H) {
    let o = '', braid = function (x0, y0, n, dx) {
      let b = ''; for (let i = 0; i < n; i++) b += ell(x0 + dx * i, y0 + i * 9, 5.2 - i * 0.25, 6, h);
      return b + path('M' + (x0 + dx * n - 3) + ',' + (y0 + n * 9 - 3) + 'L' + (x0 + dx * n) + ',' + (y0 + n * 9 + 8) + 'L' + (x0 + dx * n + 3) + ',' + (y0 + n * 9 - 3) + 'Z', h);
    };
    if (v === 'back') {
      o += hp('M-16,-1C-17,-13 -10,-19 0,-19C10,-19 17,-13 16,-1C15,7 9,11 0,11C-9,11 -15,7 -16,-1Z', h) + braid(0, 12, 8, 0) + circ(5, 9, 3, 'mustard-500');
    } else if (v === 'side') {
      o += braid(-12, 6, 7, -0.6) + hp('M14,-8C12,-16 4,-20 -4,-19C-12,-18 -17,-10 -16,0C-15,6 -12,9 -9,10C-10,4 -9,-2 -6,-6C-1,-11 7,-11 14,-8Z', h) + circ(-12, 4, 3, 'mustard-500');
    } else {
      const s = v === 'three' ? 3 : 0;
      o += hp('M-16.5,2C-17,-12 -9,-19.5 0,-19.5C9,-19.5 17,-12 16.5,2L13.5,-4C11,-10 6,-12 0.8,-12L0,-9L-0.8,-12C-6,-12 -11,-10 -13.5,-4Z', h);
      o += braid(-13 + s, 10, 8, -0.4) + circ(-12 + s, 6, 3, 'mustard-500');
      o += hp('M' + (-10 + s) + ',-14C' + (-6 + s) + ',-18 ' + (-1 + s) + ',-18.5 ' + (-0.5 + s) + ',-17C' + (-4 + s) + ',-16 ' + (-7 + s) + ',-14 ' + (-9 + s) + ',-11Z', 'hair-sheen');
    }
    return o;
  },
  /* C03 · backwards cap */
  cap: function (v, h, H, c) {
    let cap = (c && c.capCol) || 'forest-800', o = '';
    if (v === 'side') {
      o += hp('M-15,-4C-16,-17 -6,-22 3,-21C11,-20 16,-14 16,-6Z', cap) + rect(-27, -7, 16, 4.5, 2.2, cap) + rect(-17, -6, 32, 3, 1.5, 'shade');
      o += hp('M12,-6C14,-3 15,1 14,4L10,0Z', h);
    } else if (v === 'back') {
      /* backwards cap seen from behind: the brim faces us, a short fade at the nape below it */
      o += hp('M-11,2.5C-11,5.5 -7,7 0,7.2C7,7 11,5.5 11,2.5Z', h) + (CFG.mono ? '' : '<path d="M-11,3.5C-8,6.5 8,6.5 11,3.5"' + ST('hair-sheen', 1.2, 'opacity:.8') + '/>');
      o += hp('M-16.5,-3C-17,-16 -8,-21 0,-21C8,-21 17,-16 16.5,-3Z', cap) + (CFG.mono ? '' : hp('M-12,-15C-6,-20 6,-20 12,-15C6,-17.5 -6,-17.5 -12,-15Z', 'cream-50', 'opacity:.18'));
      o += hp('M-15.5,-4.5C-16,1.5 -8,4.8 0,4.8C8,4.8 16,1.5 15.5,-4.5C8,-2.4 -8,-2.4 -15.5,-4.5Z', cap) + (CFG.mono ? '' : hp('M-15,-3.6C-14,0.8 -7,3.4 0,3.5C7,3.4 14,0.8 15,-3.6C8,-1.6 -8,-1.6 -15,-3.6Z', 'cream-50', 'opacity:.16') +hp('M-15.5,-4.5C-8,-2.4 8,-2.4 15.5,-4.5C8,-1.2 -8,-1.2 -15.5,-4.5Z', 'shade') + '<path d="M-13,1.6C-6,4.2 6,4.2 13,1.6"' + ST('cream-50', 1, 'opacity:.25') + '/>');
    } else {
      const s = v === 'three' ? 3 : 0;
      if (v === 'three') o += rect(-28, -8, 16, 4.5, 2.2, cap);
      o += hp('M-16.5,-3C-17,-16 -8,-21 0,-21C8,-21 17,-16 16.5,-3Z', cap) + rect(-16.5, -5, 33, 3, 1.5, 'shade');
      o += hp('M' + (-5 + s) + ',-6C' + (-5 + s) + ',-10 ' + (5 + s) + ',-10 ' + (5 + s) + ',-6Z', h) + rect(-4 + s, -5, 8, 1.6, 0.8, 'cream-50');
    }
    return o;
  },
  /* C04 · bucket hat over a bob */
  bucket: function (v, h, H) {
    let hat = 'forest-600', o = '';
    if (v === 'side') {
      o += hp('M-17,-3C-18,6 -15,12 -10,13L-6,12C-8,6 -8,0 -6,-4Z', h);
      o += hp('M-11,-9C-11,-19 -5,-23 2,-23C9,-23 14,-18 14,-9Z', hat) + hp('M-22,-6C-14,-12 16,-12 24,-5L20,-2C10,-6 -10,-6 -18,-2Z', hat) + rect(-11, -10, 25, 3, 0, 'shade');
    } else if (v === 'back') {
      o += hp('M-17.5,0C-18,10 -14,15 0,15C14,15 18,10 17.5,0Z', h);
      o += hp('M-13,-8C-13,-19 -6,-23 0,-23C6,-23 13,-19 13,-8Z', hat) + hp('M-23,-3C-16,-11 16,-11 23,-3L19,1C10,-4 -10,-4 -19,1Z', hat);
    } else {
      const s = v === 'three' ? 2 : 0;
      o += hp('M-18,-2C-19,8 -16,14 -11,14L-11,-2Z', h) + hp('M18,-2C19,8 16,14 11,14L11,-2Z', h);
      o += hp('M' + (-13 + s) + ',-8C' + (-13 + s) + ',-19 ' + (-6 + s) + ',-23 ' + s + ',-23C' + (6 + s) + ',-23 ' + (13 + s) + ',-19 ' + (13 + s) + ',-8Z', hat) +
        hp('M' + (-23 + s) + ',-3C' + (-16 + s) + ',-11 ' + (16 + s) + ',-11 ' + (23 + s) + ',-3L' + (19 + s) + ',1C' + (10 + s) + ',-4 ' + (-10 + s) + ',-4 ' + (-19 + s) + ',1Z', hat) + rect(-13 + s, -9, 26, 3, 0, 'shade');
    }
    return o;
  },
  short2: function (v, h) {
    if (v === 'side') return hp('M-16,4C-18,-8 -13,-18 -3,-19C6,-20 13,-16 15,-9L12,-8C6,-10 -1,-9 -6,-4C-9,0 -10,5 -10,9Z', h);
    if (v === 'back') return hp('M-16.5,-1C-17,-14 -9,-19 0,-19C9,-19 17,-14 16.5,-1C16,6 12,10 8,10L-8,10C-12,10 -16,6 -16.5,-1Z', h);
    return hp('M-16.5,-1C-17,-14 -9,-19.5 0,-19.5C9,-19.5 17,-14 16.5,-1L14,-6C10,-11 4,-12 0,-12C-5,-12 -11,-11 -14,-6Z', h);
  },
  long2: function (v, h) {
    if (v === 'side') return hp('M14,-8C12,-17 3,-20 -5,-19C-14,-17 -18,-6 -17,8C-17,18 -15,26 -12,30L-6,29C-8,20 -8,8 -6,-1C-3,-7 6,-10 14,-8Z', h);
    if (v === 'back') return hp('M-17,-2C-18,-14 -10,-20 0,-20C10,-20 18,-14 17,-2C18,10 17,22 14,29L-14,29C-17,22 -18,10 -17,-2Z', h);
    return hp('M-17,-2C-18,-14 -10,-20 0,-20C10,-20 18,-14 17,-2C18,10 17,22 14,29L10,29C11,18 12,6 10,-6C6,-11 -6,-11 -10,-6C-12,6 -11,18 -10,29L-14,29C-17,22 -18,10 -17,-2Z', h);
  }
};

/* ── the cast ── */
const CAST2 = {
  /* Each character differs in FRAME (proportions), CLOTHING SHAPE and POSTURE before hair or accessories:
     fresher = narrow rectangle in an oversized shirt, curls in on himself · senior = tall inverted triangle, open, weight on one hip ·
     musician = long thin S-curve · dancer = upright A-line (flared kurta) · gamer = short round box, hunched forward ·
     photographer = compact, wide stance, knees soft, leaning in. `posture` is added to every standing pose. */
  fresher: {
    id: 'F01', name: 'The Fresher', role: 'Protagonist · first week on campus', note: 'Narrow frame lost in an oversized oat overshirt, messy mop, forest backpack with the mustard star. His posture opens up over the story.',
    skin: 'skin-2', head: [17, 18], hair: 'messy', accent: 'terracotta-500', face: { jaw: 0.86, chin: 0.4, eye: [2.15, 2.75], brow: 1.55 },
    body: { leg: 1, torso: 1, arm: 1, sh: 13.5, waist: 11, hip: 10.5, neckW: 4.2 },
    top: { kind: 'overshirt', c: 'cloth-oat', shade: 'cloth-oat-shade', inner: 'forest-800', hem: 21, hemW: 21, shW: 20, sleeve: 'long', sw: [14, 13.5, 13], cuff: 'cloth-oat-shade', long: true },
    bottom: { kind: 'slim', c: 'cloth-charcoal', w: [13.5, 11, 9.5] },
    shoes: { c: 'terracotta-500', sole: 'cream-50', len: 22 },
    acc: ['backpack', 'pin'], posture: {}
  },
  senior: {
    id: 'S01', name: 'The Senior', role: 'Third year · Rubaru · knows this place', note: 'Tallest, broad shoulders tapering to the hips, open rolled-sleeve terracotta overshirt, wide cuffed chinos. Weight on one hip, a hand in a pocket.',
    skin: 'skin-3', head: [15.5, 18.5], hair: 'quiff', accent: 'terracotta-500', face: { jaw: 1.0, chin: 0.56, eye: [1.8, 2.2], brow: 2.1, browFlat: true, nose: 'strong' },
    body: { leg: 1.1, torso: 1.06, arm: 1.07, sh: 20, waist: 13, hip: 12, neckW: 5.3 },
    top: { kind: 'opencoat', c: 'terracotta-500', shade: 'terracotta-700', inner: 'cream-50', hem: 13, hemW: 19, shW: 23, sleeve: 'rolled', sw: [14, 12.5, 10.5], cuff: 'terracotta-700' },
    bottom: { kind: 'wide', c: 'cream-300', w: [18, 17.5, 17], hemCol: 'cream-200', cuffed: true },
    shoes: { c: 'forest-800', sole: 'cream-50', len: 24 },
    acc: ['lanyard', 'watch'], posture: { lean: -3, leanF: -1.5, hipShift: 4, head: -2, open: 0.06 }
  },
  muse: {
    id: 'C01', name: 'The Musician', role: 'Jams · open mics · always humming', note: 'Longest legs and arms, narrow and loose, an S-curve stance with his head nodding forward. Big curly cloud, fitted mustard tee, guitar on his back.',
    skin: 'skin-4', head: [16.5, 17], hair: 'cloud', accent: 'mustard-500', face: { jaw: 0.9, chin: 0.46, eye: [1.9, 2.4], brow: 1.7 },
    body: { leg: 1.15, torso: 0.98, arm: 1.13, sh: 14, waist: 10.5, hip: 10, neckW: 4.2 },
    top: { kind: 'tee', c: 'mustard-500', shade: 'mustard-700', inner: 'mustard-500', hem: 8, hemW: 14, shW: 16.5, sleeve: 'short', sw: [14, 12, 10.5] },
    bottom: { kind: 'straight', c: 'forest-800', w: [13, 12.5, 12] },
    shoes: { c: 'cloth-charcoal', sole: 'cream-50', len: 23 },
    acc: ['guitar-back', 'bracelet'], posture: { lean: -4, leanF: 1.5, hipShift: -3, head: 6, headFwd: 3, neck: 3 }
  },
  dancer: {
    id: 'C02', name: 'The Dancer', role: 'Culture · Garba · stage', note: 'Upright and poised: long neck, chin up, a flared A-line kurta over slim leggings, one foot turned out. Long braid, clay dupatta.',
    skin: 'skin-3', head: [15, 17], hair: 'braid', accent: 'terracotta-300', face: { jaw: 0.84, chin: 0.36, eye: [1.95, 2.5], brow: 1.45 },
    body: { leg: 1.02, torso: 0.96, arm: 0.98, sh: 12.5, waist: 9.5, hip: 11, neckW: 3.8 },
    top: { kind: 'kurta', c: 'forest-600', shade: 'forest-700', inner: 'forest-600', hem: 36, hemW: 32, shW: 14, sleeve: 'three', sw: [10, 9.5, 9] },
    bottom: { kind: 'slim', c: 'terracotta-700', w: [11, 9, 8] },
    shoes: { c: 'mustard-500', sole: 'mustard-700', len: 19, flat: true },
    acc: ['dupatta', 'bangles'], posture: { lean: -1.5, head: -5, neck: 3, turnout: 10 }
  },
  gamer: {
    id: 'C03', name: 'The Gamer', role: 'Esports · tech · night owl', note: 'Shortest and stockiest: a round box of a hoodie, baggy joggers, chunky shoes, a wide stance, shoulders rounded forward. Backwards cap, headphones.',
    skin: 'skin-1', head: [17.5, 16.8], hair: 'cap', accent: 'cloth-sage', capCol: 'forest-800', face: { jaw: 1.0, chin: 0.68, eye: [1.9, 2.3], brow: 1.7 },
    body: { leg: 0.84, torso: 1.0, arm: 0.92, sh: 19, waist: 18.5, hip: 17, neckW: 5.6 },
    top: { kind: 'hoodie', c: 'cloth-sage', shade: 'forest-600', inner: 'cloth-sage', hem: 17, hemW: 22, shW: 22, sleeve: 'long', sw: [16, 15, 13], cuff: 'forest-600', round: true },
    bottom: { kind: 'joggers', c: 'cloth-charcoal', w: [21, 18.5, 10], hemCol: 'forest-600' },
    shoes: { c: 'cloth-sage', sole: 'cream-50', len: 26, chunky: true },
    acc: ['headphones'], posture: { lean: 6, head: 8, headFwd: 4, neck: -3, stance: 5 }
  },
  lens: {
    id: 'C04', name: 'The Photographer', role: 'Media · memories · always one step back', note: 'Compact and grounded: wide stance, soft knees, leaning in to look. Boxy utility vest, baggy cargos, bucket hat over a bob, camera on a strap.',
    skin: 'skin-2', head: [16, 16.5], hair: 'bucket', accent: 'cloth-blush', face: { jaw: 0.9, chin: 0.48, eye: [1.9, 2.4], brow: 1.5 },
    body: { leg: 0.88, torso: 0.92, arm: 0.95, sh: 14.5, waist: 12.5, hip: 14, neckW: 4.2 },
    top: { kind: 'vest', c: 'cloth-blush', shade: 'terracotta-300', inner: 'forest-700', hem: 12, hemW: 19, shW: 17, sleeve: 'short', sw: [12, 11, 10] },
    bottom: { kind: 'cargo', c: 'cream-300', w: [19, 18, 17], hemCol: 'cream-200' },
    shoes: { c: 'cloth-charcoal', sole: 'cream-50', len: 21 },
    acc: ['camera2'], posture: { lean: 3, knee: 9, stance: 7, head: 4, headFwd: 2 }
  },
  stranger: {
    id: 'X', name: 'Stranger', role: 'Someone he has not met yet', skin: 'stranger', head: [16, 17], hair: 'short2',
    body: { leg: 1, torso: 1, arm: 1, sh: 15, waist: 12.5, hip: 12, neckW: 4.6 },
    top: { kind: 'tee', c: 'stranger', shade: 'stranger', inner: 'stranger', hem: 10, hemW: 17, shW: 17, sleeve: 'long', sw: [12, 11, 10] },
    bottom: { kind: 'straight', c: 'stranger', w: [15, 14, 13] }, shoes: { c: 'stranger', sole: 'stranger', len: 21 }, acc: [], posture: {}
  },
  stranger2: {
    id: 'X', name: 'Stranger', role: '', skin: 'stranger', head: [15.5, 17], hair: 'long2',
    body: { leg: 0.98, torso: 0.95, arm: 0.97, sh: 13.5, waist: 11, hip: 12.5, neckW: 4.2 },
    top: { kind: 'kurta', c: 'stranger', shade: 'stranger', inner: 'stranger', hem: 26, hemW: 22, shW: 15, sleeve: 'long', sw: [10, 9.5, 9] },
    bottom: { kind: 'slim', c: 'stranger', w: [12, 10, 9] }, shoes: { c: 'stranger', sole: 'stranger', len: 19, flat: true }, acc: ['tote'], posture: {}
  },
  stranger3: {
    id: 'X', name: 'Stranger', role: '', skin: 'stranger', head: [16.5, 17], hair: 'short2',
    body: { leg: 0.94, torso: 1.02, arm: 1, sh: 17, waist: 15, hip: 14, neckW: 5 },
    top: { kind: 'hoodie', c: 'stranger', shade: 'stranger', inner: 'stranger', hem: 14, hemW: 19, shW: 19, sleeve: 'long', sw: [14, 13, 12] },
    bottom: { kind: 'straight', c: 'stranger', w: [16, 15, 14] }, shoes: { c: 'stranger', sole: 'stranger', len: 22 }, acc: [], posture: { lean: 2 }
  }
};

/* ── poses: angles in degrees (0 = down, + toward screen right). Arms/legs listed [screen-left, screen-right];
      in side and 3/4 views the first is the FAR limb. hands: 'pocket' | 'strap' (hand hidden on a strap).
      Each character's `posture` is added on top, so one pose reads differently on each body. ── */
const POSES2 = {
  /* fresher: the arc from guarded to open (slump 1 → 0, backpack both → one → hand → off) */
  'f-idle': { view: 'front', slump: 1, head: -3, a: [[-7, 160], [7, -160]], l: [[-3, 0], [3, 0]], hands: ['strap', 'strap'], face: 'unsure' },
  'f-idle-back': { view: 'back', slump: 1, a: [[-8, 6], [8, -6]], l: [[-3, 0], [3, 0]] },
  'f-arc-1': { view: 'front', slump: 1, head: -2, a: [[-5, 163], [5, -163]], l: [[-2, 0], [2, 0]], hands: ['strap', 'strap'], face: 'unsure' },
  'f-arc-2': { view: 'front', slump: 0.75, head: 7, a: [[-122, -146], [6, -160]], l: [[-3, 0], [4, 0]], hands: ['', 'strap'], face: 'shy', behindHead: 'L' },
  'f-arc-3': { view: 'three', slump: 0.45, lean: -3, head: -6, a: [[2, 165], [22, -70]], l: [[-3, 0], [6, 0]], hands: ['strap', ''], face: 'laugh' },
  'f-arc-4': { view: 'three', slump: 0.15, pack: 'one', head: -5, a: [[-4, 10], [52, -60]], l: [[-6, 0], [12, -2]], face: 'grin' },
  'f-arc-5': { view: 'front', slump: 0, pack: 'hand', packHand: 'L', lean: -1, head: -4, a: [[-8, 4], [36, -18]], l: [[-9, 0], [9, 0]], face: 'grin' },
  'f-look': { view: 'three', slump: 0.8, head: -8, a: [[2, 165], [12, -10]], l: [[-2, 0], [5, 0]], hands: ['strap', ''], face: 'unsure-look' },
  'f-look-up': { view: 'side', slump: 0.6, head: -12, a: [[4, 160], [-2, 158]], l: [[-6, 0], [6, 0]], hands: ['strap', 'strap'], face: 'curious' },
  'f-wave-shy': { view: 'front', slump: 0.6, head: 4, a: [[-7, 160], [24, -132]], l: [[-3, 0], [4, 0]], hands: ['strap', ''], face: 'shy' },
  'f-neck': { view: 'three', slump: 0.7, head: 6, a: [[4, 160], [128, 140]], l: [[-2, 0], [5, 0]], hands: ['strap', ''], face: 'shy', behindHead: 'R' },
  'f-open': { view: 'front', slump: 0, lean: -2, head: -3, a: [[-30, 8], [30, -8]], l: [[-8, 0], [8, 0]], face: 'grin' },
  'f-laugh': { view: 'three', slump: 0, lean: -6, head: -10, a: [[-6, 120], [18, -100]], l: [[-4, 0], [7, 0]], face: 'laugh' },
  'f-pulled': { view: 'side', lean: -6, head: -4, a: [[-10, 20], [72, -6]], l: [[18, 0], [-14, 22]], face: 'laugh' },
  'f-walk-shy-a': { view: 'side', walk: true, slump: 1, lean: 3, a: [[2, 160], [-2, 158]], l: [[-14, 16], [14, -2]], hands: ['strap', 'strap'], face: 'unsure' },
  'f-walk-shy-b': { view: 'side', walk: true, slump: 1, lean: 3, a: [[2, 160], [-2, 158]], l: [[14, -2], [-14, 16]], hands: ['strap', 'strap'], face: 'unsure' },
  'f-pose': { view: 'front', head: 6, a: [[-12, 10], [150, 30]], l: [[-6, 0], [8, 0]], face: 'grin' },
  'f-dance': { view: 'front', lean: -4, head: -8, a: [[-140, -30], [62, -96]], l: [[-10, 0], [16, -30]], face: 'laugh', bounce: -4 },
  'f-garba': { view: 'three', lean: -3, head: -6, a: [[-110, -50], [80, 60]], l: [[-8, 0], [22, -40]], face: 'grin', hold: 'dandiya' },
  /* generic walk (strangers); the cast uses walkPose() */
  'walk-a': { view: 'side', walk: true, lean: 3, a: [[6, 14], [-6, 14]], l: [[-6, 6], [6, 0]] },
  'walk-b': { view: 'side', walk: true, lean: 4, a: [[26, 22], [-24, 12]], l: [[-22, 26], [24, -4]] },
  'walk-c': { view: 'side', walk: true, lean: 3, bounce: -3, a: [[4, 16], [-4, 16]], l: [[-2, 48], [6, 0]] },
  'walk-d': { view: 'side', walk: true, lean: 4, a: [[-24, 12], [26, 22]], l: [[24, -4], [-22, 26]] },
  'walk-back-a': { view: 'back', a: [[-9, 5], [7, -3]], l: [[-4, 0], [4, 0]], lift: 'L' },
  'walk-back-b': { view: 'back', a: [[-6, 3], [10, -6]], l: [[-4, 0], [4, 0]], lift: 'R' },
  /* senior: seniority is behaviour, not age. He takes up space, stays loose, leads, looks back, includes. */
  's-pocket-front': { view: 'front', head: 4, a: [[-18, 46], [12, -4]], l: [[-2, 0], [12, -4]], hands: ['pocket', ''], face: 'easy' },
  's-stand': { view: 'three', head: 4, a: [[8, -40], [26, 30]], l: [[-2, 0], [12, -6]], hands: ['pocket', ''], face: 'easy' },
  's-walk-relaxed': { view: 'side', walk: true, lean: 1, a: [[14, -50], [-20, 18]], l: [[-18, 22], [20, -4]], hands: ['', 'pocket'] },
  's-turn-back': { view: 'side', lean: 0, headTurn: true, head: -4, a: [[16, -50], [-30, 60]], l: [[-10, 8], [10, 0]], hands: ['', ''], face: 'talk' },
  's-you-new': { view: 'three', lean: 3, head: 10, a: [[8, -40], [16, 12]], l: [[-4, 0], [14, -4]], hands: ['pocket', ''], face: 'grin' },
  's-point': { view: 'three', lean: 3, a: [[-6, 2], [96, -8]], l: [[-6, 0], [12, -4]], hands: ['', ''], face: 'talk' },
  's-lean': { view: 'side', lean: -8, a: [[-40, 30], [8, -60]], l: [[14, 0], [-12, 24]], hands: ['', 'pocket'], face: 'easy' },
  's-arm-around': { view: 'front', lean: 2, head: 6, a: [[-16, 40], [104, -10]], l: [[-4, 0], [8, 0]], hands: ['pocket', ''], face: 'grin' },
  's-intro': { view: 'three', lean: 2, head: 6, a: [[-96, 40], [60, -40]], l: [[-6, 0], [10, -4]], face: 'grin' },
  's-dance': { view: 'front', lean: 3, head: 6, a: [[-120, -60], [24, -30]], l: [[-12, 0], [10, 0]], hands: ['', ''], face: 'laugh' },
  's-garba': { view: 'three', lean: 2, head: 4, a: [[-100, -40], [90, 40]], l: [[-10, 0], [20, -36]], face: 'grin', hold: 'dandiya' },
  /* musician */
  'm-stand': { view: 'front', head: 4, a: [[-8, 6], [-40, 150]], l: [[-4, 0], [8, -2]], face: 'easy' },
  'm-adjust': { view: 'three', head: 8, a: [[30, -70], [-6, 150]], l: [[-6, 0], [8, -2]], face: 'easy' },
  'm-play': { view: 'front', head: -6, a: [[-10, -149], [20, -80]], l: [[-6, 0], [8, 0]], face: 'grin', hold: 'guitar' },
  'm-laugh': { view: 'three', lean: -8, head: -12, a: [[-10, 110], [20, -120]], l: [[-6, 0], [10, 0]], face: 'laugh' },
  'm-garba': { view: 'three', lean: -4, head: -4, a: [[-120, -30], [70, 70]], l: [[-6, 0], [24, -44]], face: 'laugh', hold: 'dandiya' },
  /* dancer */
  'd-stand': { view: 'front', head: -2, a: [[-14, 34], [14, -34]], l: [[-2, 0], [10, -4]], face: 'easy' },
  'd-pull': { view: 'side', lean: 10, head: -6, a: [[60, -10], [-78, 4]], l: [[-28, 30], [28, -6]], face: 'grin' },
  'd-garba': { view: 'front', lean: -5, head: -6, a: [[-120, -40], [72, 80]], l: [[-6, 0], [24, -46]], face: 'grin', hold: 'dandiya' },
  'd-twirl': { view: 'three', lean: -6, head: -10, a: [[-150, -20], [110, 20]], l: [[-4, 0], [30, -60]], face: 'laugh' },
  /* gamer */
  'g-stand': { view: 'front', head: 2, a: [[-12, 58], [12, -58]], l: [[-4, 0], [4, 0]], hands: ['pocket', 'pocket'], face: 'easy' },
  'g-phone': { view: 'three', head: 6, a: [[-8, 6], [60, -70]], l: [[-4, 0], [8, 0]], face: 'grin', hold: 'phone' },
  'g-catchup': { view: 'side', walk: true, lean: 12, a: [[60, 60], [-50, 20]], l: [[-34, 50], [40, -10]], face: 'grin' },
  'g-wave-far': { view: 'front', a: [[-12, 6], [150, 20]], l: [[-4, 0], [5, 0]], face: 'grin' },
  'g-cheer': { view: 'front', a: [[-150, -14], [150, 14]], l: [[-8, 0], [8, 0]], face: 'laugh', bounce: -6 },
  'g-garba': { view: 'three', lean: 4, head: 2, a: [[-90, -60], [96, 30]], l: [[-8, 0], [18, -30]], face: 'grin', hold: 'dandiya' },
  /* photographer */
  'p-stand': { view: 'front', head: 4, a: [[-12, 10], [18, -78]], l: [[-4, 0], [4, 0]], face: 'easy' },
  'p-shoot': { view: 'three', head: 2, a: [[-96, -142], [96, 142]], l: [[-10, 0], [10, -6]], face: 'focus', hold: 'camera-face' },
  'p-check': { view: 'front', head: 14, a: [[-20, 128], [20, -128]], l: [[-3, 0], [3, 0]], face: 'focus-down', hold: 'camera-hands' },
  /* seated, from behind: the ending and the saved seat */
  'sit-back': { view: 'back', sit: 50, legs: false, a: [[-12, 8], [12, -8]] },
  'sit-back-hug': { view: 'back', sit: 50, legs: false, a: [[-12, 8], [104, -8]] },
  'sit-back-hugL': { view: 'back', sit: 50, legs: false, a: [[-104, 8], [12, -8]] },
  'sit-back-lean': { view: 'back', sit: 50, legs: false, lean: -10, head: -6, a: [[-40, 2], [40, -2]] },
  'sit-back-save': { view: 'back', sit: 50, legs: false, lean: 3, a: [[-12, 8], [40, 4]] },
  'sit-back-turn': { view: 'back', sit: 50, legs: false, lean: 4, headView: 'side', head: -4, a: [[-12, 8], [40, 4]], face: 'grin' },
  'sit-back-pat': { view: 'back', sit: 50, legs: false, lean: 4, headView: 'side', head: -6, a: [[-12, 8], [46, -12]], face: 'grin' },
  'sit-back-scoot': { view: 'back', sit: 50, legs: false, lean: 7, a: [[-34, 12], [10, -6]] },
  'sit-back-down': { view: 'back', sit: 66, legs: false, lean: 0, a: [[-20, 10], [20, -10]] },
  'sit-back-photo': { view: 'back', sit: 50, legs: false, a: [[-12, 8], [164, -8]], hold: 'camera-up' },
  'sit-back-look': { view: 'back', sit: 50, legs: false, headView: 'side', head: 4, a: [[-12, 8], [12, -8]], face: 'grin' },
  'sit-front-lean': { view: 'front', sit: 50, lean: 4, head: 8, a: [[-40, 60], [20, -30]], l: [[-70, 64], [74, -70]], short: true, face: 'laugh' },
  /* shared */
  'stand': { view: 'front', a: [[-10, 6], [10, -6]], l: [[-3, 0], [3, 0]], face: 'neutral' },
  'stand-three': { view: 'three', a: [[-4, 8], [12, -6]], l: [[-3, 0], [6, 0]], face: 'neutral' },
  'stand-side': { view: 'side', a: [[4, 10], [-4, 10]], l: [[-4, 0], [4, 0]], face: 'neutral' },
  'stand-back': { view: 'back', a: [[-8, 6], [8, -6]], l: [[-3, 0], [3, 0]] },
  'wave': { view: 'front', a: [[-10, 6], [138, 26]], l: [[-3, 0], [4, 0]], face: 'grin' },
  'sit': { view: 'side', sit: 50, a: [[20, 34], [34, 40]], l: [[88, -90], [92, -94]], face: 'easy' },
  'sit-front': { view: 'front', sit: 50, lean: -3, a: [[-30, 50], [30, -50]], l: [[-80, 70], [80, -70]], short: true, face: 'grin' },
  'cheer': { view: 'front', a: [[-150, -14], [150, 14]], l: [[-7, 0], [7, 0]], face: 'laugh', bounce: -6 },
  'talk-side': { view: 'side', a: [[-6, 8], [48, 64]], l: [[-6, 0], [6, 0]], face: 'talk' },
  'greet-side': { view: 'side', a: [[-6, 8], [74, 6]], l: [[-7, 0], [7, 0]], face: 'grin' }
};
/* poses each character uses by default */
const ROLE_POSES = {
  fresher: { stand: 'f-idle', three: 'f-look', interact: 'f-look-up', seat: 'sit', end: 'f-open', garba: 'f-garba', dance: 'f-dance' },
  senior: { stand: 's-pocket-front', three: 's-stand', interact: 's-turn-back', seat: 'sit', point: 's-point', garba: 's-garba', dance: 's-dance' },
  muse: { stand: 'm-stand', three: 'm-adjust', interact: 'm-play', seat: 'sit', garba: 'm-garba', dance: 'm-play' },
  dancer: { stand: 'd-stand', three: 'stand-three', interact: 'd-pull', seat: 'sit', garba: 'd-garba', dance: 'd-twirl' },
  gamer: { stand: 'g-stand', three: 'g-phone', interact: 'g-catchup', seat: 'sit', garba: 'g-garba', dance: 'g-cheer' },
  lens: { stand: 'p-stand', three: 'p-check', interact: 'p-shoot', seat: 'sit', garba: 'p-shoot', dance: 'p-shoot' }
};
/* ── six walk cycles. Frame k: 0 = A (contact, neutral) · 1 = B (far leg back) · 2 = C (passing, body up) · 3 = D (far leg forward).
      stride and arm swing in degrees; elbow bend; lean; bounce; hands/hold per character. ── */
const WALK2 = {
  fresher: { stride: 22, arm: 20, elbow: 16, lean: 3, bounce: 3, note: 'Short, careful steps that lengthen as he relaxes. Straps first, arms later.' },
  senior: { stride: 27, arm: 12, elbow: 12, lean: -1, bounce: 2, hands: ['', 'pocket'], note: 'Long unhurried stride, near hand in the pocket, barely bobs. Never in a rush.' },
  muse: { stride: 25, arm: 30, elbow: 24, lean: -3, bounce: 6, headBob: 5, note: 'A bounce on every step and loose, swinging arms. Walks to a beat only he hears.' },
  dancer: { stride: 21, arm: 16, elbow: 38, lean: -1, bounce: 2, toe: true, note: 'Light and upright, pointed toes, soft elbows. The dupatta trails behind.' },
  gamer: { stride: 15, arm: 22, elbow: 32, lean: 3, bounce: 4, note: 'Quick short steps, leaning in, elbows bent. Always slightly behind, catching up.' },
  lens: { stride: 16, arm: 0, elbow: 0, lean: 2, bounce: 2, hold: 'camera-hands', fixedArms: [[-10, 82], [-4, 76]], note: 'Drifts. Camera at chest height in both hands, ready to lift. One step behind the group.' }
};
function walkPoseV2(ch, k, o) {
  o = o || {};
  const w = WALK2[ch] || WALK2.fresher, sl = o.slump != null ? o.slump : 0, s = w.stride, ar = w.arm, e = w.elbow;
  k = ((k % 4) + 4) % 4;
  const L = [[[-s * 0.3, s * 0.35], [s * 0.3, 0]], [[-s, s * 1.1], [s, -s * 0.15]], [[-s * 0.15, s * 2.1], [s * 0.2, 0]], [[s, -s * 0.15], [-s, s * 1.1]]][k];
  let A = [[[ar * 0.3, e], [-ar * 0.3, e]], [[ar, e + 6], [-ar, e]], [[ar * 0.15, e], [-ar * 0.15, e]], [[-ar, e], [ar, e + 6]]][k];
  let hands = w.hands || ['', ''];
  if (ch === 'fresher' && sl >= 0.55) { A = [[2, 160], [-2, 158]]; hands = ['strap', 'strap']; }
  else if (ch === 'fresher' && sl >= 0.3) { A = [[2, 160], A[1]]; hands = ['strap', '']; }
  if (w.fixedArms) A = w.fixedArms;
  const P = { view: 'side', walk: true, lean: w.lean, bounce: k === 2 ? -w.bounce : k === 0 ? 0 : w.bounce * 0.3, a: A, l: L, hands: hands, hold: w.hold, face: o.face || (ch === 'fresher' && sl > 0.5 ? 'unsure' : 'easy') };
  if (w.headBob) P.head = k % 2 ? w.headBob : -w.headBob * 0.4;
  if (o.look) { P.headTurn = true; P.face = o.face || 'talk'; }
  if (sl) P.slump = sl;
  return P;
}
/* tapered limb: joints P0,P1,P2 with widths w0,w1,w2.
   One continuous outline: each side is a curve through the joint (no visible joint circle), round ends.
   A sharp bend (strap hands, sitting knees) falls back to two capsules so the inside of the joint stays clean. */
function taper(P, w, c, extra) {
  function nrm(a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1; return [-dy / L, dx / L]; }
  function off(p, n, r) { return [p[0] + n[0] * r, p[1] + n[1] * r]; }
  function pt(q) { return nf(q[0]) + ',' + nf(q[1]); }
  function capsule(a, b, wa, wb) {
    const n = nrm(a, b), ra = wa / 2, rb = wb / 2;
    return 'M' + pt(off(a, n, ra)) + 'L' + pt(off(b, n, rb)) + 'A' + nf(rb) + ',' + nf(rb) + ' 0 0 0 ' + pt(off(b, n, -rb)) + 'L' + pt(off(a, n, -ra)) + 'A' + nf(ra) + ',' + nf(ra) + ' 0 0 0 ' + pt(off(a, n, ra)) + 'Z';
  }
  const n0 = nrm(P[0], P[1]), n2 = nrm(P[1], P[2]), dot = n0[0] * n2[0] + n0[1] * n2[1];
  if (dot < 0.42) return path(capsule(P[0], P[1], w[0], w[1]) + capsule(P[1], P[2], w[1], w[2]), c, extra);
  let m = [n0[0] + n2[0], n0[1] + n2[1]], ml = Math.sqrt(m[0] * m[0] + m[1] * m[1]) || 1; m = [m[0] / ml, m[1] / ml];
  const u1 = [n0[1], -n0[0]], u2 = [n2[1], -n2[0]];                       /* segment directions */
  const len1 = Math.sqrt(Math.pow(P[1][0] - P[0][0], 2) + Math.pow(P[1][1] - P[0][1], 2)), len2 = Math.sqrt(Math.pow(P[2][0] - P[1][0], 2) + Math.pow(P[2][1] - P[1][1], 2));
  const d = Math.min(w[1] * 0.9, len1 * 0.35, len2 * 0.35), r0 = w[0] / 2, r1 = w[1] / 2, r2 = w[2] / 2, rm = r1 / Math.max(0.6, m[0] * n0[0] + m[1] * n0[1]);
  function side(sg) {   /* straight thigh / shin (or upper arm / forearm) with only the joint rounded */
    const a1 = [P[1][0] - u1[0] * d, P[1][1] - u1[1] * d], b1 = [P[1][0] + u2[0] * d, P[1][1] + u2[1] * d];
    return [off(P[0], n0, sg * r0), off(a1, n0, sg * r1), off(P[1], m, sg * rm), off(b1, n2, sg * r1), off(P[2], n2, sg * r2)];
  }
  const Ls = side(1), Rs = side(-1);
  return path('M' + pt(Ls[0]) + 'L' + pt(Ls[1]) + 'Q' + pt(Ls[2]) + ' ' + pt(Ls[3]) + 'L' + pt(Ls[4]) + 'A' + nf(r2) + ',' + nf(r2) + ' 0 0 0 ' + pt(Rs[4]) +
    'L' + pt(Rs[3]) + 'Q' + pt(Rs[2]) + ' ' + pt(Rs[1]) + 'L' + pt(Rs[0]) + 'A' + nf(r0) + ',' + nf(r0) + ' 0 0 0 ' + pt(Ls[0]) + 'Z', c, extra);
}
/* hands: a mitten (palm + thumb) along the forearm, or a fist around a strap. ts: which side the thumb is on (±1) */
function hand2(w, e, c, kind, ts) {
  const dx = w[0] - e[0], dy = w[1] - e[1], L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L, ang = Math.atan2(uy, ux) * 180 / Math.PI - 90;
  if (kind === 'strap') {
    return grp('translate(' + nf(w[0] + ux * 2) + ',' + nf(w[1] + uy * 2) + ') rotate(' + nf(ang) + ')', rect(-4.6, -2.4, 9.2, 8.2, 3.6, c) + '<path d="M-3,3.4L3,3.4"' + ST('shade', 1.1) + '/>');
  }
  ts = ts || 1;
  return grp('translate(' + nf(w[0]) + ',' + nf(w[1]) + ') rotate(' + nf(ang) + ')',
    grp('translate(' + nf(ts * 3.4) + ',1.6) rotate(' + nf(ts * -24) + ')', ell(0, 0, 1.9, 3.3, c)) + path('M-4.2,0C-4.6,4 -3.6,8.6 0,8.8C3.6,8.6 4.6,4 4.2,0C3.2,-2 -3.2,-2 -4.2,0Z', c) + '<path d="M' + nf(-ts * 1.2) + ',6.4L' + nf(-ts * 2.6) + ',4.4"' + ST('shade', 1) + '/>');
}
function lerpP(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
function band(a, b, w, c) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2;
  return path('M' + nf(a[0] + nx) + ',' + nf(a[1] + ny) + 'L' + nf(b[0] + nx) + ',' + nf(b[1] + ny) + 'L' + nf(b[0] - nx) + ',' + nf(b[1] - ny) + 'L' + nf(a[0] - nx) + ',' + nf(a[1] - ny) + 'Z', c);
}

/* torso silhouettes (torso-local: hip centre 0,0; shoulder line y = -T) */
function torso2(c, view, T, kS) {
  kS = kS || 1;
  let t = c.top, B = c.body, out = '', sh = t.shW * kS, hw = t.hemW, hem = t.hem, nw = B.neckW + 2;
  const W = { waist: B.waist + (t.round ? 4 : 0) };
  if (view === 'side') {
    const back = -B.sh * 0.62 - (t.round ? 3 : 0), front = B.sh * 0.58 + (t.round ? 3 : 0), fl = t.kind === 'kurta' ? 7 : t.long ? 2 : 0;
    const d = 'M' + nf(back - 1 - fl) + ',' + hem + 'C' + nf(back - 3) + ',' + nf(-T * 0.4) + ' ' + nf(back - 2) + ',' + nf(-T + 10) + ' ' + nf(back + 4) + ',' + nf(-T) +
      'L' + nf(front - 4) + ',' + nf(-T) + 'C' + nf(front + 2) + ',' + nf(-T + 6) + ' ' + nf(front + 2 + (t.round ? 3 : 0)) + ',' + nf(-T * 0.5) + ' ' + nf(front + fl) + ',' + hem + 'Z';
    out += path(d, t.c) + rect(back - 3, -T + 6, 6, T + hem - 6, 0, 'shade');
    if (t.kind === 'overshirt' || t.kind === 'opencoat') out += path('M' + nf(front - 5) + ',' + nf(-T) + 'L' + nf(front) + ',' + nf(-T + 6) + 'L' + nf(front) + ',' + hem + 'L' + nf(front - 4) + ',' + hem + 'Z', t.inner);
    if (t.kind === 'hoodie') out += path('M' + nf(back) + ',' + nf(-T + 2) + 'C' + nf(back - 6) + ',' + nf(-T - 8) + ' ' + nf(back + 8) + ',' + nf(-T - 10) + ' ' + nf(back + 12) + ',' + nf(-T - 1) + 'L' + nf(back + 4) + ',' + nf(-T + 12) + 'Z', t.shade) + rect(back + 4, hem - 5, front - back - 6, 5, 2, t.shade);
    if (t.kind === 'kurta') for (let k = 0; k < 3; k++) out += circ(back + 5 + k * 6, hem - 4, 1.3, 'mustard-300');
    if (t.kind === 'vest') out += path('M' + nf(back + 2) + ',' + nf(-T + 2) + 'L' + nf(front - 3) + ',' + nf(-T + 4) + 'L' + nf(front) + ',' + nf(hem - 2) + 'L' + nf(back) + ',' + nf(hem - 2) + 'Z', t.inner) + rect(front - 9, -T * 0.45, 7, 8, 1.5, 'shade');
    return out;
  }
  const k3 = view === 'three' ? 0.84 : 1, sx = view === 'three' ? 2.5 : 0, X = function (x) { return nf(x * k3 + sx); };
  const d2 = 'M' + X(-hw) + ',' + hem + 'C' + X(-hw + 1) + ',' + nf(hem - 14) + ' ' + X(-W.waist - 2) + ',' + nf(-T * 0.35) + ' ' + X(-W.waist - 1) + ',' + nf(-T * 0.55) +
    'C' + X(-W.waist) + ',' + nf(-T + 18) + ' ' + X(-sh) + ',' + nf(-T + 11) + ' ' + X(-sh + 0.5) + ',' + nf(-T + 4.5) + 'C' + X(-sh + 1.5) + ',' + nf(-T) + ' ' + X(-nw - 7) + ',' + nf(-T - 1.5) + ' ' + X(-nw - 3) + ',' + nf(-T - 2.5) +
    'L' + X(nw + 3) + ',' + nf(-T - 2.5) + 'C' + X(nw + 7) + ',' + nf(-T - 1.5) + ' ' + X(sh - 1.5) + ',' + nf(-T) + ' ' + X(sh - 0.5) + ',' + nf(-T + 4.5) + 'C' + X(sh) + ',' + nf(-T + 11) + ' ' + X(W.waist) + ',' + nf(-T + 18) + ' ' + X(W.waist + 1) + ',' + nf(-T * 0.55) +
    'C' + X(W.waist + 2) + ',' + nf(-T * 0.35) + ' ' + X(hw - 1) + ',' + nf(hem - 14) + ' ' + X(hw) + ',' + hem + 'Z';
  out += path(d2, t.c);
  /* light from the upper left: one shade plane on the far side, one soft highlight on the near side */
  out += path('M' + X(hw * 0.55) + ',' + hem + 'L' + X(hw) + ',' + hem + 'C' + X(hw - 1) + ',' + nf(hem - 14) + ' ' + X(W.waist + 2) + ',' + nf(-T * 0.35) + ' ' + X(W.waist + 1) + ',' + nf(-T * 0.55) + 'L' + X(W.waist * 0.6) + ',' + nf(-T * 0.5) + 'Z', 'shade');
  if (view !== 'back') out += path('M' + X(-sh + 1.5) + ',' + nf(-T + 4) + 'C' + X(-W.waist - 0.5) + ',' + nf(-T + 18) + ' ' + X(-W.waist - 1.5) + ',' + nf(-T * 0.3) + ' ' + X(-hw + 1) + ',' + nf(hem - 6) + 'L' + X(-hw + 5) + ',' + nf(hem - 6) + 'C' + X(-W.waist + 3) + ',' + nf(-T * 0.3) + ' ' + X(-W.waist + 3.5) + ',' + nf(-T + 18) + ' ' + X(-sh + 5.5) + ',' + nf(-T + 5) + 'Z', 'cream-50', 'opacity:.14');
  if (view === 'back') {
    if (t.kind === 'hoodie') out += path('M' + X(-12) + ',' + nf(-T + 1) + 'Q' + X(0) + ',' + nf(-T - 4) + ' ' + X(12) + ',' + nf(-T + 1) + 'L' + X(9) + ',' + nf(-T + 20) + 'Q' + X(0) + ',' + nf(-T + 27) + ' ' + X(-9) + ',' + nf(-T + 20) + 'Z', t.shade);
    if (t.kind === 'kurta') for (let j = 0; j < 6; j++) out += circ((-hw + 6 + j * (2 * hw - 12) / 5) * k3 + sx, hem - 5, 1.3, 'mustard-300');
    if (t.kind === 'vest') out += path('M' + X(-sh + 3) + ',' + nf(-T + 2) + 'L' + X(sh - 3) + ',' + nf(-T + 2) + 'L' + X(hw - 3) + ',' + nf(hem - 2) + 'L' + X(-hw + 3) + ',' + nf(hem - 2) + 'Z', t.inner);
    return out;
  }
  if (t.kind === 'overshirt' || t.kind === 'opencoat') {
    const op = t.kind === 'opencoat' ? 2 : 0;          /* the senior wears it further open */
    out += path('M' + X(-nw - op) + ',' + nf(-T - 2) + 'L' + X(nw + op) + ',' + nf(-T - 2) + 'L' + X(nw - 1 + op) + ',' + hem + 'L' + X(-nw + 1 - op) + ',' + hem + 'Z', t.inner);
    if (t.inner !== t.c) out += path('M' + X(-nw + 1) + ',' + nf(-T - 2) + 'Q' + X(0) + ',' + nf(-T + 4) + ' ' + X(nw - 1) + ',' + nf(-T - 2) + 'Z', 'shade');
    /* collar: a stand at the neck that folds into a lapel; its underside is the shade colour */
    out += path('M' + X(-nw - 1 - op) + ',' + nf(-T - 3) + 'L' + X(-nw - 6 - op) + ',' + nf(-T - 1) + 'L' + X(-nw - 5 - op) + ',' + nf(-T + 12) + 'L' + X(-1 - op) + ',' + nf(-T + 18) + 'Z', t.shade) +
      path('M' + X(nw + 1 + op) + ',' + nf(-T - 3) + 'L' + X(nw + 6 + op) + ',' + nf(-T - 1) + 'L' + X(nw + 5 + op) + ',' + nf(-T + 12) + 'L' + X(1 + op) + ',' + nf(-T + 18) + 'Z', t.shade);
    out += path('M' + X(-nw - 6 - op) + ',' + nf(-T - 1) + 'L' + X(-nw - 9 - op) + ',' + nf(-T + 7) + 'L' + X(-nw - 5 - op) + ',' + nf(-T + 12) + 'Z', t.c) + path('M' + X(nw + 6 + op) + ',' + nf(-T - 1) + 'L' + X(nw + 9 + op) + ',' + nf(-T + 7) + 'L' + X(nw + 5 + op) + ',' + nf(-T + 12) + 'Z', t.c);
    /* chest pocket with a flap, on the near side */
    const px0 = (-sh + 4.5) * k3 + sx;
    out += rect(px0, -T + 17, 8.5 * k3, 8, 1.6, t.shade) + rect(px0 - 0.5, -T + 16, 9.5 * k3, 3, 1.2, t.c) + '<path d="M' + nf(px0 - 0.5) + ',' + nf(-T + 19) + 'L' + nf(px0 + 9 * k3) + ',' + nf(-T + 19) + '"' + ST('shade', 1) + '/>';
    /* folds: two soft creases where the shirt gathers at the waist */
    out += '<path d="M' + X(-hw + 5) + ',' + nf(hem - 8) + 'Q' + X(-W.waist + 1) + ',' + nf(hem - 15) + ' ' + X(-nw - 3) + ',' + nf(hem - 13) + '"' + ST('shade', 1.2) + '/><path d="M' + X(hw - 5) + ',' + nf(hem - 10) + 'Q' + X(W.waist - 2) + ',' + nf(hem - 16) + ' ' + X(nw + 3) + ',' + nf(hem - 18) + '"' + ST('shade', 1.2) + '/>';
  }
  if (t.kind === 'tee') out += path('M' + X(-nw) + ',' + nf(-T - 1) + 'Q' + X(0) + ',' + nf(-T + 7) + ' ' + X(nw) + ',' + nf(-T - 1) + 'Z', t.shade) +
    path('M' + X(-5) + ',' + nf(-T + 16) + 'C' + X(-5) + ',' + nf(-T + 12) + ' ' + X(5) + ',' + nf(-T + 12) + ' ' + X(5) + ',' + nf(-T + 16) + 'C' + X(5) + ',' + nf(-T + 20) + ' ' + X(1) + ',' + nf(-T + 24) + ' ' + X(0) + ',' + nf(-T + 25) + 'C' + X(-1) + ',' + nf(-T + 24) + ' ' + X(-5) + ',' + nf(-T + 20) + ' ' + X(-5) + ',' + nf(-T + 16) + 'Z', 'forest-800') + star4(2.5 * k3 + sx, -T + 17.5, 2.4, 'mustard-300');
  if (t.kind === 'hoodie') {
    out += path('M' + X(-13) + ',' + nf(-T + 1) + 'Q' + X(0) + ',' + nf(-T + 15) + ' ' + X(13) + ',' + nf(-T + 1) + 'L' + X(9) + ',' + nf(-T - 3) + 'Q' + X(0) + ',' + nf(-T + 7) + ' ' + X(-9) + ',' + nf(-T - 3) + 'Z', t.shade);
    out += path('M' + X(-12) + ',' + nf(hem - 18) + 'L' + X(12) + ',' + nf(hem - 18) + 'L' + X(14) + ',' + nf(hem - 4) + 'L' + X(-14) + ',' + nf(hem - 4) + 'Z', t.shade) + rect(-hw * k3 + sx, hem - 4, 2 * hw * k3, 4, 2, t.shade);
    out += pline([[(-3) * k3 + sx, -T + 8], [(-3.5) * k3 + sx, -T + 22]], 'cream-50', 1.4) + pline([[3 * k3 + sx, -T + 8], [3.5 * k3 + sx, -T + 22]], 'cream-50', 1.4);
  }
  if (t.kind === 'kurta') {
    out += path('M' + X(-5) + ',' + nf(-T - 1) + 'L' + X(0) + ',' + nf(-T + 12) + 'L' + X(5) + ',' + nf(-T - 1) + 'Z', t.shade) + pline([[sx, -T + 12], [sx, -T + 30]], 'mustard-300', 1.2);
    for (let i = 0; i < 6; i++) out += circ((-hw + 6 + i * (2 * hw - 12) / 5) * k3 + sx, hem - 5, 1.3, 'mustard-300');
  }
  if (t.kind === 'vest') {
    out += path('M' + X(-nw) + ',' + nf(-T - 1) + 'L' + X(0) + ',' + nf(-T + 8) + 'L' + X(nw) + ',' + nf(-T - 1) + 'Z', 'cream-50');
    out += path('M' + X(-sh + 2) + ',' + nf(-T + 2) + 'L' + X(-nw - 1) + ',' + nf(-T) + 'L' + X(-2) + ',' + nf(hem - 2) + 'L' + X(-hw + 2) + ',' + nf(hem - 2) + 'Z', t.inner) +
      path('M' + X(sh - 2) + ',' + nf(-T + 2) + 'L' + X(nw + 1) + ',' + nf(-T) + 'L' + X(2) + ',' + nf(hem - 2) + 'L' + X(hw - 2) + ',' + nf(hem - 2) + 'Z', t.inner);
    out += rect((-hw + 4) * k3 + sx, hem - 16, 8 * k3, 9, 1.5, 'shade') + rect((hw - 12) * k3 + sx, hem - 16, 8 * k3, 9, 1.5, 'shade') + rect((-sh + 5) * k3 + sx, -T + 12, 7 * k3, 7, 1.5, 'shade');
  }
  return out;
}

function face2(c, view, ex, down) {
  let ink = 'hair-ink', o = '', ry = c.head[1], rx = c.head[0], dn = (down || 0) * 2.6, F = c.face || FACE0, er = F.eye || FACE0.eye, bw = F.brow || 1.6;
  if (view === 'back') return '';
  const br = function (x1, y1, x2, y2) { return '<path d="M' + nf(x1) + ',' + nf(y1 + dn) + 'L' + nf(x2) + ',' + nf(y2 + dn) + '"' + ST(ink, bw) + '/>'; };
  const eye = function (x, y, kx) { return ell(x, y, er[0] * kx, er[1], ink) + circ(x + er[0] * 0.38 * kx, y - er[1] * 0.38, Math.max(0.45, er[0] * 0.3), 'cream-50'); };
  const happy = ex === 'grin' || ex === 'laugh' || ex === 'shy' || ex === 'easy';
  if (view === 'side') {
    const ex0 = rx * 0.6, my0 = ry * 0.56;
    o += (ex === 'laugh' ? '<path d="M' + nf(ex0 - 2.5) + ',1Q' + nf(ex0) + ',-2 ' + nf(ex0 + 2.5) + ',1"' + ST(ink, 1.6) + '/>' : '<g data-eyes="0.5">' + eye(ex0, 0.5, 0.85) + '</g>');
    o += br(ex0 - 3, -6, ex0 + 2.6, ex === 'unsure' || ex === 'curious' ? -8 : F.browFlat ? -6.2 : -6.8);
    if (ex === 'talk' || ex === 'grin' || ex === 'laugh') o += path('M' + nf(rx * 0.7) + ',' + nf(my0 - 1) + 'Q' + nf(rx * 0.86) + ',' + nf(my0 + 4) + ' ' + nf(rx * 1.0) + ',' + nf(my0 - 0.5) + 'Z', ink); else o += '<path d="M' + nf(rx * 0.72) + ',' + nf(my0) + 'Q' + nf(rx * 0.86) + ',' + nf(my0 + 1.2) + ' ' + nf(rx * 0.98) + ',' + nf(my0 - 0.6) + '"' + ST(ink, 1.5) + '/>';
    o += '<path d="M' + nf(rx * 1.02) + ',' + nf(ry * 0.4) + 'Q' + nf(rx * 0.92) + ',' + nf(ry * 0.42) + ' ' + nf(rx * 0.9) + ',' + nf(ry * 0.36) + '"' + ST('shade', 1.2) + '/>';
    if (happy) o += circ(ex0 - 3.5, 6, 2.6, 'terracotta-300', 'opacity:.55');
    return o;
  }
  let dx = view === 'three' ? 4.5 : 0, look = ex === 'unsure-look' ? -1.8 : ex === 'curious' ? 1.5 : 0, eyeL = -6 + dx, eyeR = (view === 'three' ? 4.5 : 6) + dx, ey = 1 + dn;
  if (ex === 'focus-down') ey = 3;
  if (ex === 'laugh') o += '<path d="M' + nf(eyeL - 2.4) + ',2Q' + nf(eyeL) + ',-1.5 ' + nf(eyeL + 2.4) + ',2"' + ST(ink, 1.6) + '/>' + '<path d="M' + nf(eyeR - 2.4) + ',2Q' + nf(eyeR) + ',-1.5 ' + nf(eyeR + 2.4) + ',2"' + ST(ink, 1.6) + '/>';
  else o += '<g data-eyes="' + nf(ey) + '">' + eye(eyeL + look, ey, 1) + eye(eyeR + look, ey, view === 'three' ? 0.9 : 1) + '</g>';
  /* brows carry most of the acting */
  const by = F.browFlat ? -6 : -5.5;
  if (ex === 'unsure' || ex === 'unsure-look' || ex === 'shy') o += br(eyeL - 3, -5, eyeL + 2.5, -7) + br(eyeR - 2.5, -7, eyeR + 3, -5);
  else if (ex === 'focus' || ex === 'focus-down') o += br(eyeL - 3, -6.5, eyeL + 2.5, -5) + br(eyeR - 2.5, -5, eyeR + 3, -6.5);
  else if (ex === 'curious') o += br(eyeL - 3, -7.5, eyeL + 2.5, -8) + br(eyeR - 2.5, -8, eyeR + 3, -7.5);
  else if (ex !== 'neutral' && !F.browFlat) o += '<path d="M' + nf(eyeL - 3) + ',' + nf(dn - 5.5) + 'Q' + nf(eyeL) + ',' + nf(dn - 8) + ' ' + nf(eyeL + 3) + ',' + nf(dn - 5.5) + '"' + ST(ink, bw) + '/><path d="M' + nf(eyeR - 3) + ',' + nf(dn - 5.5) + 'Q' + nf(eyeR) + ',' + nf(dn - 8) + ' ' + nf(eyeR + 3) + ',' + nf(dn - 5.5) + '"' + ST(ink, bw) + '/>';
  else o += br(eyeL - 3, by + 0.6, eyeL + 2.8, by - 0.4) + br(eyeR - 2.8, by - 0.4, eyeR + 3, by + 0.6);
  /* nose: a soft base (strong: plus a bridge shadow) */
  const ny = ry * 0.3 + dn * 0.5;
  if (view === 'three') o += path('M' + nf(dx + 1.2) + ',' + nf(ny - 4) + 'C' + nf(dx + 3.6) + ',' + nf(ny - 0.5) + ' ' + nf(dx + 4.6) + ',' + nf(ny + 1.6) + ' ' + nf(dx + 1.6) + ',' + nf(ny + 2.2) + 'Z', 'shade');
  else o += '<path d="M' + nf(-1.7) + ',' + nf(ny + 0.6) + 'Q0,' + nf(ny + 2.4) + ' ' + nf(1.9) + ',' + nf(ny + 0.4) + '"' + ST('shade', 1.4) + '/>' + (F.nose === 'strong' ? '<path d="M1.2,' + nf(ny - 5) + 'L1.8,' + nf(ny) + '"' + ST('shade', 1.2) + '/>' : '');
  const mx = dx * 0.9, my = ry * 0.52 + dn * 0.6;
  if (ex === 'grin' || ex === 'laugh') o += path('M' + nf(mx - 5) + ',' + nf(my - 1) + 'Q' + nf(mx) + ',' + nf(my + 7) + ' ' + nf(mx + 5) + ',' + nf(my - 1) + 'Z', ink) + path('M' + nf(mx - 2.5) + ',' + nf(my + 2.6) + 'Q' + nf(mx) + ',' + nf(my + 4.6) + ' ' + nf(mx + 2.5) + ',' + nf(my + 2.6) + 'Z', 'terracotta-300');
  else if (ex === 'talk') o += ell(mx, my + 1, 2.6, 2.2, ink);
  else if (ex === 'easy' || ex === 'shy') o += '<path d="M' + nf(mx - 3.5) + ',' + nf(my) + 'Q' + nf(mx + 0.5) + ',' + nf(my + 3.2) + ' ' + nf(mx + 4) + ',' + nf(my - 0.6) + '"' + ST(ink, 1.5) + '/>';
  else if (ex === 'unsure' || ex === 'unsure-look') o += '<path d="M' + nf(mx - 2.5) + ',' + nf(my + 1) + 'Q' + nf(mx) + ',' + nf(my + 0.2) + ' ' + nf(mx + 2.5) + ',' + nf(my + 1.2) + '"' + ST(ink, 1.5) + '/>';
  else if (ex === 'curious') o += ell(mx, my + 1, 1.6, 1.8, ink);
  else o += '<path d="M' + nf(mx - 2.5) + ',' + nf(my + 0.6) + 'L' + nf(mx + 2.5) + ',' + nf(my + 0.6) + '"' + ST(ink, 1.5) + '/>';
  if (happy || ex === 'curious') o += circ(eyeL - 3.5, my - 2.5, 2.8, 'terracotta-300', 'opacity:.5') + circ(eyeR + 3, my - 2.5, view === 'three' ? 2.2 : 2.8, 'terracotta-300', 'opacity:.5');
  return o;
}

/* head silhouettes: a cranium plus a jaw that is each character's own (fresher soft and young, senior broad and square) */
var FACE0 = { jaw: 0.9, chin: 0.46, eye: [1.9, 2.4], brow: 1.6 };
function headShape(rx, ry, view, F) {
  const jw = F.jaw, cw = F.chin, q = function (x, y) { return nf(x) + ',' + nf(y); };
  if (view === 'back') return 'M' + q(-rx, 0) + 'C' + q(-rx, -ry * 0.56) + ' ' + q(-rx * 0.56, -ry) + ' ' + q(0, -ry) + 'C' + q(rx * 0.56, -ry) + ' ' + q(rx, -ry * 0.56) + ' ' + q(rx, 0) + 'C' + q(rx, ry * 0.5) + ' ' + q(rx * 0.6, ry * 0.95) + ' ' + q(0, ry * 0.97) + 'C' + q(-rx * 0.6, ry * 0.95) + ' ' + q(-rx, ry * 0.5) + ' ' + q(-rx, 0) + 'Z';
  if (view === 'side') return 'M' + q(-rx * 0.98, 0) + 'C' + q(-rx * 0.98, -ry * 0.62) + ' ' + q(-rx * 0.5, -ry) + ' ' + q(rx * 0.05, -ry) + 'C' + q(rx * 0.62, -ry) + ' ' + q(rx * 0.98, -ry * 0.58) + ' ' + q(rx, -ry * 0.12) +
    'C' + q(rx * 1.02, ry * 0.02) + ' ' + q(rx * 1.0, ry * 0.08) + ' ' + q(rx * 1.04, ry * 0.14) + 'C' + q(rx * 1.19, ry * 0.3) + ' ' + q(rx * 1.21, ry * 0.36) + ' ' + q(rx * 1.05, ry * 0.41) +
    'C' + q(rx * 1.03, ry * 0.47) + ' ' + q(rx * 1.07, ry * 0.53) + ' ' + q(rx * 1.03, ry * 0.6) + 'C' + q(rx * 1.01, ry * 0.66) + ' ' + q(rx * 1.03, ry * 0.72) + ' ' + q(rx * 0.97, ry * 0.8) +
    'C' + q(rx * (0.9 + cw * 0.1), ry * 0.94) + ' ' + q(rx * 0.78, ry * 1.0) + ' ' + q(rx * 0.55, ry * 0.98) + 'C' + q(rx * 0.2, ry * (0.98 - jw * 0.04)) + ' ' + q(-rx * 0.15, ry * 0.8) + ' ' + q(-rx * 0.32, ry * 0.58) +
    'C' + q(-rx * 0.6, ry * 0.55) + ' ' + q(-rx * 0.98, ry * 0.35) + ' ' + q(-rx * 0.98, 0) + 'Z';
  const sx = view === 'three' ? 2 : 0, fx = view === 'three' ? 0.94 : 1;   /* 3/4: the chin turns toward the camera's right */
  return 'M' + q(-rx, 0) + 'C' + q(-rx, -ry * 0.56) + ' ' + q(-rx * 0.56, -ry) + ' ' + q(0, -ry) + 'C' + q(rx * 0.56, -ry) + ' ' + q(rx, -ry * 0.56) + ' ' + q(rx, 0) +
    'C' + q(rx, ry * 0.34) + ' ' + q(rx * jw * fx + sx * 0.5, ry * 0.66) + ' ' + q(rx * cw + sx, ry * 0.9) + 'C' + q(rx * cw * 0.5 + sx, ry * 1.02) + ' ' + q(-rx * cw * 0.5 + sx, ry * 1.02) + ' ' + q(-rx * cw + sx, ry * 0.9) +
    'C' + q(-rx * jw, ry * 0.66) + ' ' + q(-rx, ry * 0.34) + ' ' + q(-rx, 0) + 'Z';
}
function head2(c, view, ex, hairCol, ho) {
  ho = ho || {};
  let H = ho.bare ? function () { return ''; } : (HAIR2[c.hair] || HAIR2.short2), h = hairCol || 'hair-ink', s = c.skin, rx = c.head[0], ry = c.head[1], o = '', F = c.face || FACE0;
  const mono = CFG.mono || c.skin === 'stranger';
  const earsShow = ho.bare || (c.hair !== 'braid' && c.hair !== 'bucket' && c.hair !== 'long2');
  const ear = function (x, flip) { return ell(x, 2, 3.3, 4.4, s) + (mono ? '' : ell(x + (flip ? -0.6 : 0.6), 2.3, 1.4, 2.4, 'shade')); };
  if (view === 'side') {
    o += path(headShape(rx, ry, 'side', F), s);
    o += H('side', h, null, c);
    if (earsShow) o += ear(-1.5, false);
  } else if (view === 'back') {
    if (earsShow) o += ell(-rx, 1.5, 3.2, 4.2, s) + ell(rx, 1.5, 3.2, 4.2, s);
    o += path(headShape(rx, ry, 'back', F), s) + H('back', h, null, c);
  } else {
    if (earsShow) o += ear(-rx + (view === 'three' ? 1 : 0), true) + (view === 'three' ? '' : ear(rx, false));
    o += path(headShape(rx, ry, view, F), s);
    if (!mono) o += path('M' + nf(-rx * 0.9) + ',' + nf(ry * 0.2) + 'C' + nf(-rx * 0.86) + ',' + nf(ry * 0.6) + ' ' + nf(-rx * F.jaw * 0.7) + ',' + nf(ry * 0.8) + ' ' + nf(-rx * F.chin) + ',' + nf(ry * 0.92) + 'L' + nf(-rx * F.chin * 0.6) + ',' + nf(ry * 0.84) + 'C' + nf(-rx * 0.7) + ',' + nf(ry * 0.7) + ' ' + nf(-rx * 0.8) + ',' + nf(ry * 0.5) + ' ' + nf(-rx * 0.9) + ',' + nf(ry * 0.2) + 'Z', 'cream-50', 'opacity:.12');
    o += H(view, h, null, c);
  }
  if (!mono && !ho.noFace) o += face2(c, view, ex || 'neutral', ho.down || 0);
  return o;
}

function accBehind(c, view, P) {
  let o = '', T = P.T;
  c.acc.forEach(function (a) {
    if (a === 'backpack' && P.pack === 'both') {
      if (view === 'front') { const pw = Math.max(c.body.sh, c.top.shW) + 4; o += rect(-pw, -T + 4 - P.slump * 2, 2 * pw, 44, 11, 'forest-900'); }
      if (view === 'three') o += rect(-c.body.sh - 13, -T + 6 - P.slump * 2, 22, 44, 9, 'forest-800') + star4(-c.body.sh - 4, -T + 20 - P.slump * 2, 3.5, 'mustard-500');
    }
    if (a === 'backpack' && P.pack === 'one') {
      if (view === 'front') o += grp('rotate(-8 ' + c.body.sh + ' ' + (-T + 4) + ')', rect(c.body.sh * 0.1, -T + 13, c.body.sh + 9, 42, 10, 'forest-900'));
      if (view === 'three') o += grp('rotate(10 ' + (-c.body.sh) + ' ' + (-T + 6) + ')', rect(-c.body.sh - 12, -T + 14, 22, 42, 9, 'forest-800') + star4(-c.body.sh - 3, -T + 28, 3.5, 'mustard-500'));
    }
    if (a === 'guitar-back') {
      if (view === 'front' || view === 'three') o += grp('translate(' + (-c.body.sh + 5) + ',' + (-T + 8) + ') rotate(-22)', rect(-3.5, -48, 7, 46, 2, 'forest-900') + rect(-6, -60, 12, 14, 3.5, 'forest-900') + circ(-3, -56, 1.4, 'mustard-300') + circ(3, -56, 1.4, 'mustard-300') + circ(-3, -51, 1.4, 'mustard-300') + circ(3, -51, 1.4, 'mustard-300'));

    }
    if (a === 'dupatta') {
      if (view === 'side') o += path('M-8,' + (-T + 2) + 'C-26,' + (-T + 20) + ' -30,-6 -34,20C-28,18 -22,8 -12,' + (-T + 22) + 'Z', 'terracotta-300');
      if (view === 'front' || view === 'three') o += path('M' + (c.body.sh - 2) + ',' + (-T + 2) + 'C' + (c.body.sh + 14) + ',' + (-T + 24) + ' ' + (c.body.sh + 12) + ',-4 ' + (c.body.sh + 20) + ',22L' + (c.body.sh + 9) + ',20C' + (c.body.sh + 6) + ',-2 ' + (c.body.sh + 4) + ',' + (-T + 24) + ' ' + (c.body.sh - 6) + ',' + (-T + 8) + 'Z', 'terracotta-300');
    }
    if (a === 'tote' && view !== 'back') o += rect(c.body.sh - 2, -T * 0.4, 14, 18, 3, 'stranger');
  });
  return o;
}
function accOver(c, view, P, part) {
  let o = '', T = P.T, sh = c.body.sh, psh = Math.max(sh, c.top.shW * (P.kS || 1) - 1);
  c.acc.forEach(function (a) {
    if (part === 'pack' && a !== 'backpack') return;
    if (a === 'backpack' && (P.pack === 'both' || P.pack === 'one') && (view !== 'back' || part === 'pack')) {
      const one = P.pack === 'one';
      if (view === 'back') {
        if (one) o += pline([[psh - 6, -T], [psh - 3, -T + 14]], 'forest-800', 4);
        o += grp((one ? 'translate(5,9) rotate(' + nf(9 + (P.packRot || 0)) + ' ' + psh + ' ' + (-T + 6) + ')' : 'translate(0,' + nf(-P.slump * 2) + ') rotate(' + nf(P.packRot || 0) + ' 0 ' + (-T + 6) + ')'), rect(-psh - 3, -T + 5, 2 * psh + 6, 48, 11, 'forest-800') + pline([[-6, -T + 6], [-5, -T - 2], [5, -T - 2], [6, -T + 6]], 'forest-800', 3.6) +
          rect(-psh + 2, -T + 30, 2 * psh - 4, 20, 7, 'forest-700') + pline([[-psh + 5, -T + 30], [psh - 5, -T + 30]], 'mustard-500', 1.6) + star4(0, -T + 18, 5, 'mustard-500') +
          rect(psh - 5, -T + 36, 4, 9, 2, 'terracotta-500') + rect(-psh - 3, -T + 5, 6, 48, 0, 'pshade', 'opacity:.7'));
      }
      if (view === 'side') o += grp((one ? 'translate(-2,8) ' : '') + 'rotate(' + nf((P.packRot || 0) + (one ? 9 : 0)) + ' ' + (-sh * 0.6) + ' ' + (-T + 6) + ')', rect(-sh * 0.62 - 20, -T + 5, 21, 46, 8, 'forest-800') + rect(-sh * 0.62 - 22, -T + 25, 9, 20, 4, 'forest-700') + star4(-sh * 0.62 - 10, -T + 18, 4, 'mustard-500')) + pline([[2, -T + 1], [6, -T + 30]], 'forest-800', 4.4);
      const kx = P.kS || 1;
      if (view === 'front') o += (one ? '' : pline([[-10 * kx, -T + 1], [-11.5 * kx, -T + 36]], 'forest-800', 5)) + pline([[10 * kx, -T + 1], [11.5 * kx, -T + 36]], 'forest-800', 5);
      if (view === 'three') o += (one ? '' : pline([[-6, -T + 1], [-7, -T + 34]], 'forest-800', 4.6)) + pline([[12 * kx, -T + 1], [12 * kx, -T + 34]], 'forest-800', 4.6);
    }
    if (a === 'pin' && (view === 'front' || view === 'three')) o += circ(view === 'three' ? 12 : -sh + 7.5, -T + 13, 3.2, 'mustard-500') + star4(view === 'three' ? 12 : -sh + 7.5, -T + 13, 2.2, 'forest-800');
    if (a === 'lanyard') {
      if (view === 'front' || view === 'three') { const dx = view === 'three' ? 3 : 0; o += pline([[-5 + dx, -T], [dx, -T + 24], [5 + dx, -T]], 'mustard-500', 1.8) + rect(-5 + dx, -T + 23, 10, 13, 2, 'cream-50') + rect(-3 + dx, -T + 27, 6, 2.4, 1, 'forest-800') + star4(dx, -T + 32.5, 2, 'terracotta-500'); }
      if (view === 'side') o += pline([[3, -T], [8, -T + 22]], 'mustard-500', 1.8) + rect(5, -T + 21, 6, 12, 1.6, 'cream-50');
      if (view === 'back') o += pline([[-6, -T], [0, -T + 4], [6, -T]], 'mustard-500', 1.8);
    }
    if (a === 'guitar-back') {
      if (view === 'back') o += grp('rotate(-18 0 ' + (-T * 0.4) + ')', path('M0,' + (-T - 50) + 'L0,' + (-T - 2), 'none') + rect(-3.5, -T - 44, 7, 40, 2, 'forest-900') + rect(-6, -T - 56, 12, 13, 3, 'forest-900') + ell(0, -T * 0.6, 15, 17, 'forest-700') + ell(0, -T * 0.1, 19, 21, 'forest-700') + path('M-17,' + nf(-T * 0.1) + 'C-17,' + nf(-T * 0.1 - 30) + ' 17,' + nf(-T * 0.1 - 30) + ' 17,' + nf(-T * 0.1), 'none') + pline([[-15, -T * 0.05], [-13, -T * 0.6], [13, -T * 0.6], [15, -T * 0.05]], 'mustard-500', 1.4) + rect(-6, -T * 0.3, 12, 8, 2, 'forest-900'));
      if (view === 'front' || view === 'three') o += pline([[-sh + 3, -T + 1], [sh - 2, -T * 0.25]], 'forest-900', 3.4);
      if (view === 'side') o += grp('translate(-14,0) rotate(-16)', rect(-3.5, -T * 0.55 - 58, 7, 48, 2, 'forest-900') + rect(-6, -T * 0.55 - 70, 12, 14, 3.5, 'forest-900') + ell(0, -T * 0.55, 12, 14, 'forest-700') + ell(-1, -T * 0.1, 15, 18, 'forest-700') + pline([[-12, -T * 0.05], [-11, -T * 0.55], [-6, -T * 0.75]], 'mustard-500', 1.4)) + pline([[2, -T + 1], [-2, -T * 0.4]], 'forest-900', 3.2);
    }
    if (a === 'camera2' && !P.camFace && !P.camHands) {
      if (view === 'front' || view === 'three') { const cx = view === 'three' ? 8 : 4; o += pline([[-sh + 3, -T + 1], [cx, -18]], 'cloth-charcoal', 2.2) + rect(cx - 9, -24, 18, 12, 3, 'cloth-charcoal') + circ(cx, -18, 4, 'cream-200') + circ(cx, -18, 2, 'cloth-charcoal'); }
      if (view === 'side') o += pline([[0, -T + 1], [6, -20]], 'cloth-charcoal', 2.2) + rect(2, -25, 14, 11, 3, 'cloth-charcoal') + circ(14, -19.5, 3.6, 'cream-200');
      if (view === 'back') o += pline([[sh - 3, -T + 1], [-6, -18]], 'cloth-charcoal', 2.2);
    }
  });
  return o;
}
function accNeck(c, view) {
  let o = '';
  if (c.acc.indexOf('headphones') > -1) {
    if (view === 'front' || view === 'three') { const dx = view === 'three' ? 2 : 0; o += path('M' + (-13 + dx) + ',2C' + (-13 + dx) + ',12 ' + (13 + dx) + ',12 ' + (13 + dx) + ',2', 'none') + pline([[-12 + dx, 1], [-10 + dx, 8], [10 + dx, 8], [12 + dx, 1]], 'forest-800', 3) + rect(-17 + dx, -4, 8, 11, 3.5, 'forest-800') + rect(9 + dx, -4, 8, 11, 3.5, 'forest-800') + rect(-15 + dx, -2, 3, 7, 1.5, 'mustard-500'); }
    if (view === 'side') o += rect(-4, 0, 9, 11, 3.5, 'forest-800') + pline([[-8, 5], [10, 8]], 'forest-800', 3);
    if (view === 'back') o += pline([[-12, 2], [0, 6], [12, 2]], 'forest-800', 3);
  }
  return o;
}
function held2(kind, hand, other, view, c) {
  if (kind === 'dandiya') return grp('translate(' + nf(hand[0]) + ',' + nf(hand[1]) + ') rotate(-28)', dandiyaStick()) + grp('translate(' + nf(other[0]) + ',' + nf(other[1]) + ') rotate(32)', dandiyaStick());
  if (kind === 'phone') return grp('translate(' + nf(hand[0]) + ',' + nf(hand[1] - 4) + ') rotate(-12)', rect(-6, -11, 12, 20, 2.5, 'cloth-charcoal') + rect(-4.5, -9, 9, 15, 1.5, 'mustard-300') + star4(0, -2, 3, 'forest-800'));
  if (kind === 'camera-up') return grp('translate(' + nf(hand[0]) + ',' + nf(hand[1] - 6) + ')', rect(-10, -8, 20, 14, 3, 'cloth-charcoal') + rect(-6, -11, 7, 4, 1.4, 'cloth-charcoal') + circ(4, -1, 2, 'mustard-300'));
  if (kind === 'camera-hands' && view === 'side') { const mx = (hand[0] + other[0]) / 2, my = (hand[1] + other[1]) / 2; return rect(mx - 9, my - 9, 16, 13, 3, 'cloth-charcoal') + rect(mx + 6, my - 7, 7, 9, 2, 'cloth-charcoal') + rect(mx + 12, my - 6, 2, 7, 1, 'cream-200') + rect(mx - 6, my - 12, 6, 4, 1.4, 'cloth-charcoal'); }
  if (kind === 'camera-hands') return rect((hand[0] + other[0]) / 2 - 10, (hand[1] + other[1]) / 2 - 8, 20, 13, 3, 'cloth-charcoal') + circ((hand[0] + other[0]) / 2, (hand[1] + other[1]) / 2 - 1.5, 4, 'cream-200') + rect((hand[0] + other[0]) / 2 - 6, (hand[1] + other[1]) / 2 - 7, 12, 6, 1, 'mustard-300');
  return '';
}

/* figure2(char, { x, y, s, facing, pose, face, view, slump, pack, packHand, noPack, bare, mono, hold, hairCol }) → SVG <g>
   slump  0 (open) … 1 (guarded): head sinks into raised shoulders, shoulders narrow, knees close, stride shortens.
   pack   'both' (both straps) · 'one' (slung on one shoulder) · 'hand' (carried) · 'off'.
   bare   body only: no hair, hats or accessories (the silhouette test).                                        */
function figureV2(char, opts) {   /* the v2 renderer, kept for the before/after card */
  opts = opts || {};
  const c = typeof char === 'string' ? (CAST2[char] || CAST2.stranger) : char;
  const P = typeof opts.pose === 'object' ? opts.pose : (POSES2[opts.pose || 'stand'] || POSES2.stand);
  const view = opts.view || P.view || 'front', side = view === 'side', three = view === 'three', front = !side && !three;
  const prevMono = CFG.mono; if (opts.mono) CFG.mono = col(opts.mono);
  const bare = !!opts.bare, sitting = !!P.sit;
  const po = (P.noPosture || opts.noPosture) ? {} : (c.posture || {});
  const B = c.body, Lk = B.leg, T = BASE.torso * B.torso, up = BASE.upper * B.arm, fo = BASE.fore * B.arm;
  const slump = opts.slump != null ? opts.slump : (P.slump || 0);
  const knee = sitting ? 0 : (po.knee || 0), legK = front && knee ? Math.cos(rad(knee)) : 1;
  const thigh = BASE.thigh * Lk * legK, shin = BASE.shin * Lk * legK;
  const lean = (P.lean || 0) + (sitting ? 0 : side ? (po.lean || 0) : three ? (po.lean || 0) * 0.6 : (po.leanF || 0)) + slump * (side ? 7 : three ? 4 : 0);
  const hipX = (P.hipShift || 0) + (sitting || side ? 0 : (po.hipShift || 0) * (three ? 0.6 : 1));
  /* legs relative to hip, then ground the lowest foot */
  const hipW = side ? 1.5 : three ? B.hip * 0.6 : B.hip * 0.62;
  const hL = side ? [-1.5, 0] : three ? [-hipW + 2, 0] : [-hipW, 0], hR = side ? [1.5, 0] : three ? [hipW + 3, 0] : [hipW, 0];
  let l = (P.l || [[-3, 0], [3, 0]]).map(function (x) { return [x[0], x[1]]; }), a = P.a || [[-10, 6], [10, -6]];
  if (!sitting) {
    if (front || view === 'back') {
      const st = (po.stance || 0) * (1 - slump), kk = 1 - 0.6 * slump;
      l[0][0] = l[0][0] * kk - st; l[1][0] = l[1][0] * kk + st;
      l[0][1] += 5 * slump; l[1][1] -= 5 * slump;          /* knees in */
    } else {
      const str = P.walk ? 1 - 0.38 * slump : 1, kn = knee * (three ? 0.7 : 1);
      l = l.map(function (x) { return [x[0] * str + kn, x[1] * str - kn * 1.7]; });
    }
  }
  function leg(h, ang, lift) { const k = limbEnd(h, ang[0], thigh), e = limbEnd(k, ang[0] + ang[1], shin * (lift ? 0.8 : 1) * (P.short ? 0.85 : 1)); return [h, k, e]; }
  let LL = leg([hL[0] + hipX, 0], l[0], P.lift === 'L'), LR = leg([hR[0] + hipX, 0], l[1], P.lift === 'R');
  const hipY = P.sit ? -P.sit : -(Math.max(LL[2][1], LR[2][1]) + BASE.ankle) + (P.bounce || 0);
  const off = function (Pt) { return [Pt[0], Pt[1] + hipY]; };
  LL = LL.map(off); LR = LR.map(off);
  const H0 = [hipX, hipY];
  const tr = function (p) { return add(H0, rot(p, lean)); };
  const kS = 1 - 0.12 * slump + (po.open || 0);
  const shY = -T + 5 - slump * (front ? -1.5 : 1.5); /* front: arm caps sit just under the jaw so the sunk head reads as a shrug, not hands on cheeks */
  const shL = tr(side ? [-1, shY] : three ? [(-B.sh * 0.72 + 2.5) * kS, shY] : [(-B.sh + 1.5) * kS, shY]), shR = tr(side ? [1.5, shY] : three ? [(B.sh * 0.7 + 2.5) * kS, shY] : [(B.sh - 1.5) * kS, shY]);
  const neck = tr([three ? 2.5 : side ? 2 : 0, -T - 2 - (po.neck || 0) + slump * 4.5]);
  const pHead = sitting ? (po.head || 0) * 0.5 : (po.head || 0);
  const headTilt = lean + (P.head || 0) + pHead * (side ? 1 : three ? 0.7 : 0.2) + slump * (side ? 12 : three ? 8 : 0);
  const headOff = (slump * 6 + (po.headFwd || 0)) * (side ? 1 : three ? 0.6 : 0);
  const hands = P.hands || ['', ''];
  function arm(sh, ang, hd) { const e = limbEnd(sh, ang[0], up); return [sh, e, limbEnd(e, ang[0] + ang[1], fo * (hd === 'strap' ? 0.55 : hd === 'pocket' ? 0.8 : 1))]; }
  const AL = arm(shL, a[0], hands[0]), AR = arm(shR, a[1], hands[1]);
  let out = '';
  const torsoTr = 'translate(' + nf(H0[0]) + ',' + nf(H0[1]) + ') rotate(' + nf(lean) + ')';
  const hv = P.headView || view;
  const headTr = 'translate(' + nf(neck[0] + headOff) + ',' + nf(neck[1] - c.head[1] + 3) + ') rotate(' + nf(headTilt) + ')' + (P.headTurn ? ' scale(-1,1)' : '');
  const hasPack = c.acc.indexOf('backpack') > -1;
  const pack = opts.pack || (opts.noPack ? 'off' : P.pack || 'both');
  const accP = { T: T, pack: pack, packRot: opts.packRot, kS: kS, slump: slump, camFace: (opts.hold || P.hold) === 'camera-face', camHands: (opts.hold || P.hold) === 'camera-hands' || (opts.hold || P.hold) === 'camera-up' };
  function drawLeg(Lg, far) {
    const w = c.bottom.w, cuff = c.bottom.cuffed || c.bottom.kind === 'joggers';
    const e = Lg[2], k = Lg[1], dx = e[0] - k[0], dy = e[1] - k[1], dl = Math.sqrt(dx * dx + dy * dy) || 1;
    const ankle = cuff ? [e[0] - dx / dl * 5, e[1] - dy / dl * 5] : e;
    let s = taper([Lg[0], k, ankle], [w[0], w[1], w[2]], c.bottom.c);
    if (c.bottom.kind === 'cargo') { const m = lerpP(Lg[0], k, 0.62); s += rect(m[0] - 4, m[1] - 5, 8, 10, 2, 'shade'); }
    if (!side && !far && !CFG.mono && (c.bottom.kind === 'wide' || c.bottom.kind === 'straight')) { const a0 = lerpP(Lg[0], k, 0.3), a1 = lerpP(k, ankle, 0.86); s += '<path d="M' + nf(a0[0]) + ',' + nf(a0[1]) + 'L' + nf(k[0]) + ',' + nf(k[1]) + 'L' + nf(a1[0]) + ',' + nf(a1[1]) + '"' + ST('cream-50', 0.9, 'opacity:.35') + '/>'; }
    if (cuff) { s += c.bottom.cuffed ? band(ankle, e, 7, c.skin) + band(lerpP(k, ankle, 0.88), ankle, w[2] + 2, c.bottom.hemCol || c.bottom.c) : band(lerpP(k, ankle, 0.88), ankle, w[2] + 1, c.bottom.hemCol || c.bottom.c); }
    s += shoe2(c, e, far, view, Lg);
    if (far && (side || three)) s += '<g opacity=".18">' + taper([Lg[0], k, ankle], [w[0], w[1], w[2]], 'forest-950') + '</g>';
    return s;
  }
  function drawArm(A, far, hand) {
    let t = c.top, w = t.sw, s = '', clr = far && (side || three) ? t.shade : t.c;
    if (t.sleeve === 'short') { const m = lerpP(A[0], A[1], 0.55); s += taper([A[0], A[1], A[2]], [8.4, 8, 7], c.skin) + taper([A[0], lerpP(A[0], m, 0.5), m], [w[0], w[1], w[1] - 1], clr); }
    else if (t.sleeve === 'rolled') { const r = lerpP(A[1], A[2], 0.12); s += taper([A[1], lerpP(A[1], A[2], 0.5), A[2]], [8.6, 8, 7.4], c.skin) + taper([A[0], lerpP(A[0], A[1], 0.5), r], [w[0], w[1], w[1]], clr) + band(lerpP(A[1], A[2], 0.02), lerpP(A[1], A[2], 0.16), w[1] + 1.5, t.cuff || t.shade); }
    else if (t.sleeve === 'three') { const q = lerpP(A[1], A[2], 0.5); s += taper([A[1], q, A[2]], [8, 7.6, 7], c.skin) + taper([A[0], A[1], q], [w[0], w[1], w[2]], clr); }
    else {
      s += taper(A, [w[0], w[1], w[2]], clr) + (t.cuff ? band(lerpP(A[1], A[2], 0.86), lerpP(A[1], A[2], 0.98), w[2] + 0.5, t.cuff) : '');
      const u1x = A[1][0] - A[0][0], u1y = A[1][1] - A[0][1], u2x = A[2][0] - A[1][0], u2y = A[2][1] - A[1][1], cr = u1x * u2y - u1y * u2x, l1 = Math.sqrt(u1x * u1x + u1y * u1y) || 1, l2 = Math.sqrt(u2x * u2x + u2y * u2y) || 1, sn = cr / (l1 * l2);
      if (Math.abs(sn) > 0.25 && !CFG.mono) { const g = sn > 0 ? 1 : -1, nx = (-u1y / l1 - u2y / l2) * g * 0.5, ny = (u1x / l1 + u2x / l2) * g * 0.5, q0 = lerpP(A[1], A[0], 0.22), q2 = lerpP(A[1], A[2], 0.22), rr = w[1] / 2 - 2;
        s += '<path d="M' + nf(q0[0] + nx * rr) + ',' + nf(q0[1] + ny * rr) + 'Q' + nf(A[1][0] + nx * (rr - 2)) + ',' + nf(A[1][1] + ny * (rr - 2)) + ' ' + nf(q2[0] + nx * rr) + ',' + nf(q2[1] + ny * rr) + '"' + ST('shade', 1.2) + '/>'; }
    }
    if (hand === 'strap') s += hand2(A[2], A[1], c.skin, 'strap');
    else if (hand !== 'pocket') s += hand2(A[2], A[1], c.skin, 'open', side || three ? -1 : (A[2][0] < 0 ? -1 : 1));
    if (!bare && c.acc.indexOf('watch') > -1 && !far && hand !== 'pocket') { s += band(lerpP(A[1], A[2], 0.8), lerpP(A[1], A[2], 0.88), 8.2, 'forest-950') + band(lerpP(A[1], A[2], 0.82), lerpP(A[1], A[2], 0.86), 5, 'mustard-300'); }
    if (!bare && c.acc.indexOf('bracelet') > -1 && far) { s += band(lerpP(A[1], A[2], 0.82), lerpP(A[1], A[2], 0.88), 8.4, 'terracotta-500'); }
    if (!bare && c.acc.indexOf('bangles') > -1) { s += band(lerpP(A[1], A[2], 0.78), lerpP(A[1], A[2], 0.82), 8.4, 'mustard-500') + band(lerpP(A[1], A[2], 0.85), lerpP(A[1], A[2], 0.89), 8.2, 'mustard-300'); }
    return s;
  }
  const holdKind = bare ? null : (opts.hold || P.hold), showLegs = P.legs !== false;
  /* back layer */
  if (!bare) out += grp(torsoTr, accBehind(c, view, accP));
  if (side || three) { out += drawArm(AL, true, hands[0]); if (showLegs) out += drawLeg(LL, true); }
  if (front || view === 'back') { if (showLegs) out += drawLeg(LL, false) + drawLeg(LR, false); }
  if ((side || three) && showLegs) out += drawLeg(LR, false);
  /* neck, torso */
  out += grp('translate(' + nf(neck[0]) + ',' + nf(neck[1]) + ') rotate(' + nf(headTilt * 0.5) + ')', rect(-B.neckW, -7, 2 * B.neckW, 13 + slump * 3 + (po.neck || 0), 3, c.skin) + (CFG.mono || c.skin === 'stranger' || view === 'back' ? '' : rect(-B.neckW, 1, 2 * B.neckW, 5, 2, 'shade')));
  out += grp(torsoTr, torso2(c, view, T, kS) + (bare ? '' : accOver(c, view, accP)));
  if (!bare) out += grp('translate(' + nf(neck[0]) + ',' + nf(neck[1]) + ')', accNeck(c, view));
  if (holdKind === 'guitar' && view === 'front') out += grp('translate(' + nf(H0[0] + 4) + ',' + nf(H0[1] - 12) + ') scale(1.3)', guitarShape());
  const headSvg = grp(headTr, head2(c, hv, opts.face || P.face, opts.hairCol, { bare: bare, down: front ? slump : 0 }));
  const bh = P.behindHead; /* 'L' | 'R': that arm goes behind the head (hand on the back of the neck) */
  if (view === 'back') out += drawArm(AL, false, hands[0]) + drawArm(AR, false, hands[1]) + (bare ? '' : grp(torsoTr, accOver(c, view, accP, 'pack'))) + headSvg;
  else if (side || three) out += (bh === 'R' ? drawArm(AR, false, hands[1]) + headSvg : headSvg + drawArm(AR, false, hands[1]));
  else out += (bh === 'L' ? drawArm(AL, false, hands[0]) : '') + (bh === 'R' ? drawArm(AR, false, hands[1]) : '') + headSvg + (bh === 'L' ? '' : drawArm(AL, false, hands[0])) + (bh === 'R' ? '' : drawArm(AR, false, hands[1]));
  if (holdKind === 'camera-face') out += grp(headTr, rect(-11 + (three ? 5 : 0), -6, 24, 15, 3.5, 'cloth-charcoal') + circ(3 + (three ? 5 : 0), 1.5, 5.5, 'cream-200') + circ(3 + (three ? 5 : 0), 1.5, 2.6, 'cloth-charcoal') + rect(-8 + (three ? 5 : 0), -9.5, 7, 3.6, 1.4, 'cloth-charcoal'));
  else if (holdKind) out += held2(holdKind, AR[2], AL[2], view, c);
  /* the backpack carried in one hand */
  if (!bare && hasPack && pack === 'hand') { const hp2 = (opts.packHand || P.packHand) === 'L' ? AL[2] : AR[2]; out += packHanging(hp2, view); }
  CFG.mono = prevMono;
  const s = opts.s || 1, f = opts.facing || 1;
  return grp('translate(' + nf(opts.x || 0) + ',' + nf(opts.y || 0) + ') scale(' + nf(s * f * 1000) / 1000 + ',' + nf(s * 1000) / 1000 + ')', out, ' class="rb-fig2 rb-fig2-' + (typeof char === 'string' ? char : 'x') + '"' + (opts.attrs || ''));
}
/* the backpack hanging from a hand by its top loop */
function packHanging(h, view) {
  const x = h[0], y = h[1];
  if (view === 'side') return grp('translate(' + nf(x) + ',' + nf(y) + ') rotate(6)', pline([[-3, -2], [-3, 5], [3, 5], [3, -2]], 'forest-800', 3) + rect(-11, 4, 22, 36, 8, 'forest-800') + rect(-9, 22, 18, 14, 5, 'forest-700') + star4(0, 15, 3.6, 'mustard-500'));
  return grp('translate(' + nf(x) + ',' + nf(y) + ') rotate(-4)', pline([[-4, -2], [-4, 5], [4, 5], [4, -2]], 'forest-800', 3) + rect(-15, 4, 30, 38, 9, 'forest-800') + rect(-12, 23, 24, 16, 6, 'forest-700') + pline([[-10, 23], [10, 23]], 'mustard-500', 1.4) + star4(0, 14, 4, 'mustard-500') + rect(9, 27, 4, 8, 2, 'terracotta-500'));
}
/* the backpack set down on the ground / a step (back view, bottom at y = 0) */
function packDown(x, y, s) {
  return grp('translate(' + nf(x) + ',' + nf(y) + ') scale(' + nf(s || 1) + ')', ell(0, 0, 24, 4, 'shade') + rect(-19, -46, 38, 46, 11, 'forest-800') + pline([[-7, -46], [-6, -53], [6, -53], [7, -46]], 'forest-800', 3.4) +
    rect(-14, -22, 28, 20, 7, 'forest-700') + pline([[-11, -22], [11, -22]], 'mustard-500', 1.6) + star4(0, -33, 5, 'mustard-500') + rect(12, -18, 4, 9, 2, 'terracotta-500') + rect(-19, -46, 6, 46, 0, 'shade', 'opacity:.7'));
}
function shoe2(c, e, far, view, Lg) {
  const sh = c.shoes, L = sh.len, hgt = sh.chunky ? 11 : sh.flat ? 7 : 9.5;
  if (view === 'side' || view === 'three') {
    let tilt = 0, k = Lg[1], ang = Math.atan2(e[0] - k[0], e[1] - k[1]) * 180 / Math.PI; tilt = Math.max(-35, Math.min(30, -ang * 0.35));
    const g = path('M' + nf(-6) + ',' + nf(-hgt + 2) + 'C-6,' + nf(-hgt - 1) + ' ' + nf(L * 0.45) + ',' + nf(-hgt - 1) + ' ' + nf(L - 5) + ',' + nf(-hgt * 0.45) + 'C' + nf(L) + ',' + nf(-hgt * 0.2) + ' ' + nf(L) + ',3 ' + nf(L - 4) + ',3L-6,3Z', sh.c) + rect(-6.5, 0, L + 2, 3.4, 1.7, sh.sole);
    return grp('translate(' + nf(e[0]) + ',' + nf(e[1] + BASE.ankle - 3) + ') rotate(' + nf(tilt) + ')' + (view === 'three' ? ' scale(.82,1)' : ''), g + (far ? path('M-6,' + nf(-hgt + 2) + 'L' + nf(L) + ',' + nf(-hgt + 2) + 'L' + nf(L) + ',4L-6,4Z', 'shade') : ''));
  }
  const w = L * 0.72, x0 = e[0] - w / 2, x1 = e[0] + w / 2, yb = e[1] + BASE.ankle, yt = yb - hgt - 1;
  const toe = path('M' + nf(x0) + ',' + nf(yb) + 'L' + nf(x0) + ',' + nf(yt + hgt * 0.5) + 'Q' + nf(x0) + ',' + nf(yt) + ' ' + nf(e[0]) + ',' + nf(yt) + 'Q' + nf(x1) + ',' + nf(yt) + ' ' + nf(x1) + ',' + nf(yt + hgt * 0.5) + 'L' + nf(x1) + ',' + nf(yb) + 'Z', sh.c);
  const lace = !sh.flat && !CFG.mono ? '<path d="M' + nf(e[0] - 2.4) + ',' + nf(yt + 2.2) + 'L' + nf(e[0] + 2.4) + ',' + nf(yt + 2.2) + 'M' + nf(e[0] - 2.4) + ',' + nf(yt + 4.6) + 'L' + nf(e[0] + 2.4) + ',' + nf(yt + 4.6) + '"' + ST('cream-50', 1, 'opacity:.6') + '/>' : '';
  return toe + lace + (far ? '' : ell(x0 + w * 0.28, yt + 2.4, w * 0.16, 1.2, 'cream-50', 'opacity:.25')) + rect(x0 - 0.5, yb - 3.5, w + 1, 3.5, 1.7, sh.sole);
}
function figureSVGV2(char, opts) {
  opts = opts || {};
  const w = opts.w || 140, h = opts.h || 250;
  const inner = (opts.shadow === false ? '' : footShadow(w / 2, h - 10, 30)) + figureV2(char, Object.assign({ x: w / 2, y: h - 10, s: 1 }, opts));
  return svgDoc('0 0 ' + w + ' ' + h, inner, ' width="' + (opts.width || w) + '" height="' + (opts.height || h) + '" class="rb-svg"');
}

/* small shared shapes */
function footShadow(x, y, w, c) { return ell(x, y, w, w * 0.16, c || 'shade'); }
function dandiyaStick() {
  return rect(-2, -26, 4, 40, 2, 'terracotta-500') + rect(-2, -20, 4, 4, 0, 'mustard-500') + rect(-2, -10, 4, 4, 0, 'cream-50') + rect(-2, 0, 4, 4, 0, 'mustard-500');
}
function guitarShape() {
  /* acoustic guitar, body at origin, neck up-left (local) */
  return grp('rotate(-38)', rect(-2.6, -62, 5.2, 46, 1.6, 'forest-800') + rect(-4.4, -72, 8.8, 12, 2.6, 'forest-900') +
    circ(0, -8, 12.4, 'terracotta-500') + circ(0, 8, 15.6, 'terracotta-500') + circ(0, -1, 5, 'forest-900') + rect(-6, 13, 12, 3, 1.4, 'forest-900') +
    path('M-12,0C-12,-6 12,-6 12,0', 'none'));
}

/* the cast is locked: figure / figureSVG are the v3 rig (02-rig.js) */
const CAST = CAST2, POSES = POSES2, HAIR = HAIR2;
