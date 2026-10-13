import { clamp, lerp } from '@rubaru/art';
import { PRIO, ticker } from '../runtime/ticker';

export const EASE = {
  linear: function (t) { return t; },
  in: function (t) { return 1 - Math.cos(t * Math.PI / 2); },
  out: function (t) { return 1 - Math.pow(1 - t, 3); },
  inOut: function (t) { return (1 - Math.cos(t * Math.PI)) / 2; }
};

/* a timeline: segments back to back on a rAF clock. draw(world, p, ms) renders a frame; done() commits */
export interface TimelineHandle {
  duration: number;
  play(): TimelineHandle;
  /** Jump to the end state and commit (resize, nav during a transition). */
  complete(): void;
  kill(): void;
}

/* a timeline: segments back to back on the shared frame clock. draw(world, p, ms) renders a frame; done() commits */
export function Timeline(segs, draw, done): TimelineHandle {
  let total = 0; segs.forEach(function (s) { total += s.d; });
  let t0 = 0, over = false, off: (() => void) | null = null;
  function frame(now: number) {
    if (over) return false;
    if (!t0) t0 = now;
    const t = now - t0;
    if (t >= total) { finish(); return false; }
    for (let i = 0, acc = 0; i < segs.length; i++) {
      const s = segs[i];
      if (t < acc + s.d) { draw(s.w, lerp(s.a, s.b, (EASE[s.e] || EASE.inOut)(clamp((t - acc) / s.d, 0, 1))), t); break; }
      acc += s.d;
    }
    return true;
  }
  function stop() { if (off) { off(); off = null; } }
  function finish() { if (over) return; over = true; stop(); const z = segs[segs.length - 1]; draw(z.w, z.b, total); if (done) done(); }
  const self: TimelineHandle = {
    duration: total,
    play: function () { off = ticker.add(frame, PRIO.timeline); return self; },
    complete: finish,
    kill: function () { over = true; stop(); }
  };
  return self;
}
