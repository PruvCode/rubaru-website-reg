import { nf } from '@rubaru/art';
import { sceneOf } from '../render/scene';

/**
 * Lookups the worlds use. They see through the scene split (live elements live in detached models) and are
 * cached by the scene, so the frame loop never walks the DOM.
 */
/**
 * What a lookup returns: an HTML or SVG element (both carry inline `style`), plus the small expando caches
 * some helpers keep on it (`__p`, `__bw` …). Typed as HTMLElement for the worlds' convenience.
 */
export type Hook = Omit<HTMLElement, 'style' | 'parentNode'> & {
  /** Inline style, accepting numbers where CSS takes them (the worlds write opacities as numbers). */
  style: LooseStyle;
  parentNode: Hook;
  [expando: `__${string}`]: any;
};
type LooseStyle = { [K in keyof CSSStyleDeclaration]: CSSStyleDeclaration[K] extends string ? string | number : CSSStyleDeclaration[K] };

export function $q(root: Element, sel: string): Hook | null {
  const s = sceneOf(root);
  return (s ? s.q(sel) : root.querySelector(sel)) as Hook | null;
}

export function $qa(root: Element, sel: string): Hook[] {
  const s = sceneOf(root);
  return (s ? s.qa(sel) : Array.prototype.slice.call(root.querySelectorAll(sel))) as Hook[];
}

export function $l(root: Element, n: string): Hook | null { return $q(root, '[data-l="' + n + '"]'); }

export function $all(root: Element, sel: string): Hook[] { return $qa(root, sel); }

export function setT(el, o) {
  if (!el) return;
  let t = '';
  if (o.x || o.y) t += 'translate3d(' + nf(o.x || 0) + 'px,' + nf(o.y || 0) + 'px,0) ';
  if (o.s != null && o.s !== 1) t += 'scale(' + (Math.round(o.s * 1000) / 1000) + ') ';
  if (o.r) t += 'rotate(' + nf(o.r) + 'deg) ';
  el.style.transform = t || 'none';
  if (o.o != null) el.style.opacity = Math.round(o.o * 1000) / 1000;
  if (o.clip != null) el.style.clipPath = o.clip;
}

export function setAttrC(st, key, el, attr, val) { if (!el || st[key] === val) return; st[key] = val; el.setAttribute(attr, val); }

export function setDispC(st, key, el, on) { if (!el) return; const v = on ? '' : 'none'; if (st[key] === v) return; st[key] = v; el.style.display = v; }

/**
 * An element's layout width, read once and cached (a per-frame offsetWidth forces a synchronous layout).
 * Re-measured after fonts finish loading, since type width depends on them.
 */
export function boxWidth(el: { offsetWidth: number; __bw?: number; __bwFonts?: boolean }, fallback: number): number {
  const fontsReady = typeof document === 'undefined' || !document.fonts || document.fonts.status === 'loaded';
  if (el.__bw && (el.__bwFonts || !fontsReady)) return el.__bw;
  const w = el.offsetWidth;
  if (w) { el.__bw = w; el.__bwFonts = fontsReady; }
  return w || fallback;
}

/** Bumped by the director whenever the stage is re-laid out (resize, mode change); geometry caches key on it. */
export let layoutEpoch = 0;
export function bumpLayout(): void {
  layoutEpoch++;
}
