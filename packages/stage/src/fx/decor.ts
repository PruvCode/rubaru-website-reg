/**
 * Decorative CSS animations (the halo drift, swaying stage lights, twinkling sparks) keep repainting even when
 * the layer they are in is faded out. At every held stop, each one is paused unless it is actually visible.
 * Runs once per stop (it reads computed opacity), never per frame.
 */
const DECOR = '.rb-drift, .rb-sway, .rb-twinkle';

export function syncDecor(root: Element, allowed: boolean): void {
  const els = root.querySelectorAll<HTMLElement | SVGElement>(DECOR);
  if (!els.length) return;
  const seen = new Map<Element, boolean>();
  const visible = (el: Element): boolean => {
    for (let p: Element | null = el; p && p !== root.parentElement; p = p.parentElement) {
      const hit = seen.get(p);
      if (hit !== undefined) return hit;
      const cs = getComputedStyle(p);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.01) { seen.set(p, false); return false; }
    }
    return true;
  };
  els.forEach((el) => {
    const run = allowed && visible(el);
    const v = run ? '' : 'paused';
    if (el.style.animationPlayState !== v) el.style.animationPlayState = v;
  });
}
