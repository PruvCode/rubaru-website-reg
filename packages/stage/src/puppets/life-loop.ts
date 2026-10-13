import { STAGE, lifeOffsets } from '@rubaru/art';
import { PRIO, ticker } from '../runtime/ticker';

/** After this long without input the idles run at half rate, and after IDLE_REST they stop. */
export const IDLE_SLOW = 15_000;
export const IDLE_REST = 45_000;

/**
 * Ambient life: re-renders the puppets of the visible world (and live card performers) with idle offsets.
 * Runs on the shared ticker at `fps` (30 is plenty for breathing and blinks; the governor may lower it).
 * `after` runs once the puppets were updated (the director flushes the visible scene there).
 */
export function lifeLoop(getRoots: () => Element[], isBusy: () => boolean, after?: () => void, fps: () => number = () => 30, idleFor: () => number = () => 0) {
  let last = 0;
  const off = ticker.add(function (now) {
    STAGE.now = now;
    if (!STAGE.ambient || isBusy()) return false;   /* nothing to animate: let the clock sleep */
    /* energy: a page left alone slows its idles after 15 s and rests after 45 s (any input wakes it) */
    const idle = idleFor();
    if (idle > IDLE_REST) return false;
    const iv = 1000 / Math.max(1, fps() / (idle > IDLE_SLOW ? 2 : 1));
    if (now - last < iv - 4) return;
    last = now;
    getRoots().forEach(function (r: any) {
      const P = r.__pups; if (P) Object.keys(P).forEach(function (k) { const pp = P[k]; if (pp.base && pp._o !== 0) pp.render(lifeOffsets(pp, pp.base), pp.baseO); });
      if (r.__liveCards) r.__liveCards(now);
    });
    if (after) after();
  }, PRIO.life);
  return { stop: off };
}
