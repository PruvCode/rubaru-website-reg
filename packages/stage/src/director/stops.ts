
/* ── 08 the director: discrete, gesture-triggered chapters ───────────────────────────
   The story is never dragged by scroll. ONE intentional gesture → ONE complete transition → a stable frame → wait.

   States (one controller owns every narrative animation; worlds only draw frames, they never decide when):
     IDLE           a finished stop is on screen; the next intentional gesture is accepted
     TRANSITIONING  a timeline is playing on its own clock; every input is ignored, nothing is queued
     SETTLING       the timeline has committed its stop; wait for wheel / touch momentum to die, then IDLE

   A stop is a stable frame: a world and a progress p. A transition is a short list of segments (world, p from,
   p to, duration, ease) played back to back by a requestAnimationFrame timeline, then the stop is re-drawn exactly
   (walkers at rest) so no transition can leave a stale layer behind. Far jumps (nav links, Home/End, history,
   reduced motion) use a cut: cover → draw the target stop → uncover. */

export const CHAPTERS = [
  { n: '01', id: 'arrival', label: 'Arrival' }, { n: '02', id: 'new-people', label: 'New people' }, { n: '03', id: 'senior', label: 'The senior' },
  { n: '04', id: 'connect', label: 'Connect' }, { n: '05', id: 'explore', label: 'Explore' }, { n: '06', id: 'events', label: 'Events' },
  { n: '07', id: 'belong', label: 'Belong' }, { n: '08', id: 'memories', label: 'Memories' }, { n: '09', id: 'stories', label: 'Stories' }
];

/* the stable frames, in order. beat = the storyboard beat(s) the stop resolves */
export const STOPS = [
  { id: 'hero', ch: 0, w: 'gate', p: 0, beat: '01', label: 'New here?' },
  { id: 'campus', ch: 0, w: 'quad', p: 0.04, beat: '02', label: 'Inside the gate' },
  { id: 'new-people', ch: 1, w: 'quad', p: 0.282, beat: '03', label: 'New people. New place. New everything.' },
  { id: 'senior', ch: 2, w: 'quad', p: 0.47, beat: '04', label: 'Someone has to break the ice.' },
  { id: 'welcome', ch: 2, w: 'quad', p: 0.578, beat: '04', label: 'A senior shows him the way.' },
  { id: 'connect', ch: 3, w: 'quad', p: 0.86, beat: '05', label: 'Connect.' },
  { id: 'explore', ch: 4, w: 'fest', p: 0.12, beat: '06', label: 'Explore.' },
  { id: 'events', ch: 5, w: 'fest', p: 0.5, beat: '07–08', label: "What's happening?" },
  { id: 'belong', ch: 6, w: 'steps', p: 0.245, beat: '09', label: 'Belong.' },
  { id: 'memories', ch: 7, w: 'steps', p: 0.44, beat: '10', label: "Moments don't disappear." },
  { id: 'community', ch: 7, w: 'steps', p: 0.61, beat: '11', label: 'One community.' },
  { id: 'strangers', ch: 8, w: 'steps', p: 0.8, beat: '12', label: 'You came as strangers.' },
  { id: 'stories', ch: 8, w: 'steps', p: 1, beat: '13', label: 'You leave with stories. Someone saves you a seat.' }
];

/* transition i plays STOPS[i] → STOPS[i + 1]. A segment is [world, from, to, ms, ease]; ['hold', ms] keeps the frame.
   kind: graphic 250–500 · simple 700–1100 · character 1100–2000 · cinematic 1500–2900 · performance 2600–3700 (a complete piece of acting:
   the arrival, the senior meeting in two gestures, the walk together). Performances run on linear time because the acting inside them
   carries its own eases (anticipation, overshoot, settle), and walkers' feet are tied to the ground. The finale (2.8 s) is the payoff. */
export const TRANSITIONS = [
  { kind: 'performance', lead: 'Character', seg: [['gate', 0, 1, 2900, 'linear'], ['quad', 0, 0.04, 320, 'out']] },
  { kind: 'character', lead: 'Type', seg: [['quad', 0.04, 0.282, 2000, 'linear']] },
  { kind: 'performance', lead: 'Character', seg: [['quad', 0.282, 0.33, 420, 'out'], ['hold', 160], ['quad', 0.33, 0.47, 3100, 'linear']] },
  { kind: 'performance', lead: 'Character', seg: [['quad', 0.47, 0.578, 2600, 'linear']] },
  { kind: 'performance', lead: 'Character', seg: [['quad', 0.578, 0.86, 3000, 'linear']] },
  { kind: 'cinematic', lead: 'Environment', seg: [['quad', 0.86, 1, 1100, 'in'], ['fest', 0, 0.12, 1800, 'out']] },
  { kind: 'cinematic', lead: 'Graphic', seg: [['fest', 0.12, 0.5, 2900, 'inOut']] },
  { kind: 'performance', lead: 'Character', seg: [['fest', 0.5, 1, 700, 'in'], ['steps', 0, 0.245, 2800, 'linear']] },
  { kind: 'performance', lead: 'Character', seg: [['steps', 0.245, 0.44, 2400, 'linear']] },
  { kind: 'character', lead: 'Character', seg: [['steps', 0.44, 0.61, 2000, 'linear']] },
  { kind: 'performance', lead: 'Character', seg: [['steps', 0.61, 0.8, 2800, 'linear']] },
  { kind: 'finale', lead: 'Character', seg: [['steps', 0.8, 0.945, 2400, 'linear'], ['steps', 0.945, 1, 900, 'out']] }
];

/* input tuning (px are CSS px after deltaMode normalisation; times in ms) */
export const INPUT = { wheelThreshold: 36, burstGap: 200, settleQuiet: 220, minSettle: 160, risingAfter: 380, risingRatio: 2.2, risingMin: 24, swipe: 48, flickDist: 24, flickSpeed: 0.45, reverseSpeed: 0.6, cutOut: 300, cutIn: 380, fadeOut: 160, fadeIn: 220, carouselQuiet: 320 };

/* nav / footer anchors → stops */
export const ANCHORS = { top: 'hero', about: 'senior', events: 'events', media: 'memories', community: 'community', join: 'stories' };

export function stopIndex(id) { for (let i = 0; i < STOPS.length; i++) if (STOPS[i].id === id) return i; return -1; }

export function chapterStop(ch) { for (let i = 0; i < STOPS.length; i++) if (STOPS[i].ch === ch) return i; return 0; }

/* the segments for one step, forwards or backwards (backwards: reversed, holds dropped, eases mirrored, 0.6× time) */
export interface Seg { w: string; a: number; b: number; d: number; e: string; hold?: boolean }

export function transitionSegs(from: number, to: number): Seg[] {
  const fwd = to > from, tr = TRANSITIONS[Math.min(from, to)], out: Seg[] = [];
  let last: Seg | null = null;
  tr.seg.forEach(function (s) {
    if (s[0] === 'hold') { if (last) out.push({ w: last.w, a: last.b, b: last.b, d: s[1] as number, e: 'linear', hold: true }); return; }
    const sg: Seg = { w: s[0] as string, a: s[1] as number, b: s[2] as number, d: s[3] as number, e: s[4] as string }; last = sg; out.push(sg);
  });
  if (fwd) return out;
  const mirror = { in: 'out', out: 'in', inOut: 'inOut', linear: 'linear' };
  return out.filter(function (s) { return !s.hold; }).reverse().map(function (s) { return { w: s.w, a: s.b, b: s.a, d: Math.round(s.d * INPUT.reverseSpeed), e: mirror[s.e] || 'inOut' }; });
}
