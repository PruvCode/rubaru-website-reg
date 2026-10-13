import type { Pose } from '../types';

/* ── poses: angles in degrees (0 = down, + toward screen right). Arms/legs listed [screen-left, screen-right];
      in side and 3/4 views the first is the FAR limb. hands: 'pocket' | 'strap' (hand hidden on a strap).
      Each character's `posture` is added on top, so one pose reads differently on each body. ── */
export const POSES: Record<string, Pose> = {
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

/* ── live event-card performers: the cast dances inside the visible cards (homepage carousel) ──
   Freshers Party: each dancer loops between two poses on the beat, with a bounce on every count.
   Garba Night: the three dancers circle the ring, alternating the dandiya strike left and right; they face the way they travel. */
export const DANCE = { muse: ['m-play', 'm-strum'], fresher: ['f-dance', 'f-dance-b'], senior: ['s-dance', 'cheer'], dancer: ['d-twirl', 'd-garba'], gamer: ['g-cheer', 'g-wave-far'], lens: ['p-shoot', 'p-check'] };

/* ── acting poses added for the v3 performances (merged into POSES2, so cards can show them too) ── */
Object.assign(POSES, {
  /* arrival (back view, at the gate) */
  'fb-idle': { view: 'back', slump: 1, a: [[-20, 146], [20, -146]], l: [[-3, 0], [3, 0]], hands: ['strap', 'strap'] },
  'fb-hitch': { view: 'back', slump: 1, shrug: 6, a: [[-26, 128], [26, -128]], l: [[-3, 0], [3, 0]], hands: ['strap', 'strap'], packRot: -4 },
  'fb-settle': { view: 'back', slump: 0.95, shrug: -1, a: [[-18, 150], [18, -150]], l: [[-3, 0], [3, 0]], hands: ['strap', 'strap'], packRot: 3 },
  'fb-up': { view: 'back', slump: 0.72, a: [[-18, 150], [18, -150]], l: [[-3, 0], [3, 0]], hands: ['strap', 'strap'] },
  'fb-shift': { view: 'back', slump: 0.75, hipShift: -3, lean: -1.5, a: [[-18, 150], [18, -150]], l: [[-4, 0], [2, 0]], hands: ['strap', 'strap'], liftK: [0, 0.12] },
  /* the senior meeting */
  's-hey': { view: 'three', lean: 2, head: 4, a: [[8, -40], [104, 48]], l: [[-4, 0], [14, -4]], hands: ['pocket', 'wave'], face: 'grin' },
  's-hey-antic': { view: 'three', lean: 3, head: 6, a: [[8, -40], [30, 30]], l: [[-4, 0], [14, -4]], hands: ['pocket', ''], face: 'grin' },
  's-stop': { view: 'side', lean: -1, a: [[8, 12], [-20, 18]], l: [[-6, 2], [6, 0]], hands: ['', 'pocket'], face: 'curious' },
  's-weight': { view: 'three', lean: 1, hipShift: 3, head: 3, a: [[8, -40], [16, 10]], l: [[-6, 0], [14, -6]], hands: ['pocket', ''], face: 'easy' },
  's-point-up': { view: 'three', lean: 1, head: -5, a: [[-6, 4], [132, -16]], l: [[-6, 0], [12, -4]], hands: ['', 'point'], face: 'talk' },
  's-walk-on': { view: 'side', lean: 2, a: [[10, 14], [-20, 18]], l: [[-6, 4], [8, 0]], hands: ['', 'pocket'], face: 'talk' },
  'f-away': { view: 'three', slump: 0.9, head: -6, a: [[2, 165], [10, -8]], l: [[-2, 0], [5, 0]], hands: ['strap', ''], face: 'unsure-look' },
  'f-startle': { view: 'three', slump: 0.9, shrug: 2, head: 2, a: [[2, 165], [-6, 128]], l: [[-2, 0], [5, 0]], hands: ['strap', 'strap'], face: 'unsure' },
  'f-turn': { view: 'front', slump: 0.95, head: 2, a: [[-7, 160], [7, -160]], l: [[-3, 0], [3, 0]], hands: ['strap', 'strap'], face: 'unsure' },
  'f-hesitate': { view: 'three', slump: 0.85, head: 7, a: [[2, 165], [126, 142]], l: [[-4, 0], [4, 0]], hands: ['strap', ''], face: 'shy', behindHead: 'R' },
  'f-relax': { view: 'three', slump: 0.58, lean: -1, head: -5, a: [[2, 165], [14, -10]], l: [[-3, 0], [6, 0]], hands: ['strap', ''], face: 'easy' },
  'm-strum': { view: 'front', head: -2, a: [[-10, -149], [34, -102]], l: [[-6, 0], [10, -3]], face: 'laugh', hold: 'guitar' },
  'f-dance-b': { view: 'front', lean: 3, head: 6, a: [[-62, 96], [140, 30]], l: [[-16, 30], [10, 0]], face: 'grin', bounce: -2 },
  'f-walk-open': { view: 'side', slump: 0.45, a: [[4, 12], [-4, 12]], l: [[-4, 0], [4, 0]], face: 'easy' },
  'f-walk-ready': { view: 'side', slump: 0.62, a: [[4, 160], [-4, 12]], l: [[-4, 0], [4, 0]], hands: ['strap', ''], face: 'easy' },
  /* connect (the friends react) */
  'm-wave': { view: 'three', lean: -3, head: -4, a: [[-10, 110], [110, 40]], l: [[-6, 0], [10, 0]], hands: ['', 'wave'], face: 'grin' },
  'p-lift': { view: 'three', head: 4, a: [[-30, 128], [30, -128]], l: [[-10, 0], [10, -6]], face: 'grin', hold: 'camera-hands' }
});
