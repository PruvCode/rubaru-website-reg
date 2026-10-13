/**
 * The one animation clock. Every per-frame job (timelines, cuts, ambient life, canvas flushes) is a
 * subscriber here, so a frame runs them in a fixed order: input-driven timelines → ambient life → render.
 * The loop sleeps when nobody needs frames, and the browser already pauses rAF in hidden tabs.
 */
export type FrameFn = (now: number) => boolean | undefined | void;

interface Sub {
  fn: FrameFn;
  prio: number;
  on: boolean;
}

const subs: Sub[] = [];
let raf = 0;
let requested = false;
let running = false;
let lastNow = 0;

function loop(now: number): void {
  raf = 0;
  requested = false;
  lastNow = now;
  running = true;
  let keep = false;
  // copy: subscribers may add/remove themselves while running
  for (const s of subs.slice()) {
    if (!s.on) continue;
    try {
      if (s.fn(now) !== false) keep = true;
    } catch (e) {
      console.error('[stage] frame job failed', e);
    }
  }
  running = false;
  if (keep || requested) schedule();
}

function schedule(): void {
  if (!raf) raf = requestAnimationFrame(loop);
}

export const ticker = {
  /**
   * Run `fn` every frame until it returns `false` or the handle is removed. Lower `prio` runs first.
   * Returning `false` from a frame only means "nothing to do this frame"; the subscription stays.
   */
  add(fn: FrameFn, prio = 0): () => void {
    const s: Sub = { fn, prio, on: true };
    subs.push(s);
    subs.sort((a, b) => a.prio - b.prio);
    schedule();
    return () => {
      s.on = false;
      const i = subs.indexOf(s);
      if (i >= 0) subs.splice(i, 1);
    };
  },
  /** Make sure at least one more frame runs (e.g. after state changed outside a frame). */
  request(): void {
    requested = true;
    if (!running) schedule();
  },
  /** Timestamp of the most recent frame (rAF clock). */
  get now(): number {
    return lastNow || performance.now();
  },
};

/** Priorities, in the order a frame runs them. */
export const PRIO = { timeline: 0, cut: 1, life: 5, cards: 6, render: 10, governor: 20 } as const;
