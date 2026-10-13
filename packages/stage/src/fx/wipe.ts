/**
 * Composited wipes.
 *
 * Animating `clip-path` repaints the clipped element every frame (a whole illustration layer, or 200 px type).
 * A wipe is the same picture made with two transforms: the element's content sits in a window with
 * `overflow: clip` that slides one way, while the content slides back the other way by the same amount.
 * Only the window's edge moves, and both moves are compositor-only. The wrappers live *inside* the element,
 * so the clip stays in the element's own coordinate space (exactly like clip-path) and the element itself is
 * still the thing the world code transforms and fades.
 *
 *   element (unchanged; may carry its own transform / opacity)
 *   └ box      overflow: clip              (optional: the far edges still clip at the element's box)
 *     └ window   translate(+d), overflow: clip on the wipe axis
 *       └ counter  translate(−d)
 *         └ the element's original children
 */
interface Wipe {
  win: HTMLElement;
  counter: HTMLElement;
  d: number;
  axis: 'x' | 'y';
}

const WIPES = new WeakMap<Element, Wipe>();

function box(abs: boolean): HTMLElement {
  const e = document.createElement('div');
  const s = e.style;
  if (abs) { s.position = 'absolute'; s.inset = '0'; } else s.display = 'block';
  return e;
}

function wrap(target: Element, axis: 'x' | 'y', boxClip: boolean): Wipe {
  const el = target as HTMLElement;
  let w = WIPES.get(el);
  if (w) return w;
  // a full-size layer gets full-size wrappers; a heading gets block wrappers that keep its line layout
  const abs = el.classList.contains('rb-layer');
  const win = box(abs), counter = box(abs);
  win.className = 'rb-wipe';
  counter.className = 'rb-wipe-in';
  win.style.overflowX = axis === 'x' || boxClip ? 'clip' : 'visible';
  win.style.overflowY = axis === 'y' ? 'clip' : 'visible';
  win.style.willChange = counter.style.willChange = 'transform';
  while (el.firstChild) {
    const c = el.firstChild as HTMLElement;
    // `.rb-layer > svg` positions a layer's SVGs; keep that box now that they are no longer direct children
    if (abs && c.nodeType === 1 && c.localName === 'svg') {
      const s = c.style;
      s.position = 'absolute';
      if (!s.left) s.left = '0';
      if (!s.top) s.top = '0';
      if (!s.width) s.width = '100%';
      if (!s.height) s.height = '100%';
      s.overflow = 'visible';
    }
    counter.appendChild(c);
  }
  win.appendChild(counter);
  if (boxClip) {
    const b = box(abs);
    b.className = 'rb-wipe-box';
    b.style.overflow = 'clip';
    b.appendChild(win);
    el.appendChild(b);
  } else el.appendChild(win);
  w = { win, counter, d: NaN, axis };
  WIPES.set(el, w);
  return w;
}

function move(w: Wipe, d: number): void {
  if (d === w.d) return;
  w.d = d;
  const t = (v: number) => (w.axis === 'x' ? `translate3d(${v}px,0,0)` : `translate3d(0,${v}px,0)`);
  w.win.style.transform = t(d);
  w.counter.style.transform = t(-d);
}

/** Hide everything left of `x` (px, element space). The `clip-path: inset(… 0 … x)` of the prototype. */
export function wipeLeft(el: Element | { style: unknown } | null, x: number): void {
  if (!el) return;
  move(wrap(el as Element, 'x', false), Math.round(Math.max(0, x) * 10) / 10);
}

/** Hide the rightmost `r` px. The `clip-path: inset(… r … 0)` of the prototype. */
export function wipeRight(el: Element | { style: unknown } | null, r: number): void {
  if (!el) return;
  move(wrap(el as Element, 'x', false), -Math.round(Math.max(0, r) * 10) / 10);
}

/** Hide the top `frac` (0…1) of a layer `height` px tall, the rest clipped to its box: `clip-path: inset(frac 0 0 0)`. */
export function wipeTop(el: Element | { style: unknown } | null, frac: number, height: number): void {
  if (!el) return;
  move(wrap(el as Element, 'y', true), Math.round(Math.max(0, Math.min(1, frac)) * height * 10) / 10);
}
