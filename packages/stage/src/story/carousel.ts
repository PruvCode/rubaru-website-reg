import { nf } from '@rubaru/art';
import { $all } from '../dom/refs';

/**
 * Carousels: progress bar, counter, arrows, keyboard and mouse drag (touch and trackpads scroll natively).
 * Listeners are tied to `signal`, so a remount (resize across the mobile break) leaves nothing behind.
 */
export function initCarousels(root: Element, signal?: AbortSignal): void {
  $all(root, '[data-rb-carousel]').forEach(function (c) {
    if (c.__rb) return;
    c.__rb = true;
    const tr = c.querySelector<HTMLElement>('.rb-carousel-track');
    if (!tr) return;
    const bar = c.querySelector<HTMLElement>('[data-rb-bar]'), cnt = c.querySelector('[data-rb-count]'), cards = $all(c, '.rb-ecard');
    const opt = { passive: true, signal } as AddEventListenerOptions;
    function upd() {
      const max = tr!.scrollWidth - tr!.clientWidth, t = max > 0 ? tr!.scrollLeft / max : 0, n = cards.length;
      if (bar) bar.style.transform = 'translateX(' + nf(t * (n - 1) * 100) + '%)';
      const i = Math.round(t * (n - 1));
      if (cnt) cnt.textContent = '0' + (i + 1) + ' / 0' + n;
    }
    tr.addEventListener('scroll', upd, opt);
    const step = function (d: number) { const w = cards[0] ? cards[0].offsetWidth + 24 : 400; tr.scrollBy({ left: d * w, behavior: 'smooth' }); };
    const pv = c.querySelector('[data-rb-prev]'), nx = c.querySelector('[data-rb-next]');
    if (pv) pv.addEventListener('click', function () { step(-1); }, { signal });
    if (nx) nx.addEventListener('click', function () { step(1); }, { signal });
    tr.addEventListener('keydown', function (e: KeyboardEvent) { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }, { signal });
    let down = false, sx = 0, sl = 0;
    tr.addEventListener('pointerdown', function (e: PointerEvent) { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = tr.scrollLeft; tr.style.scrollSnapType = 'none'; tr.style.cursor = 'grabbing'; }, { signal });
    window.addEventListener('pointermove', function (e: PointerEvent) { if (down) tr.scrollLeft = sl - (e.clientX - sx); }, opt);
    window.addEventListener('pointerup', function () { if (!down) return; down = false; tr.style.scrollSnapType = ''; tr.style.cursor = ''; }, { signal });
    upd();
  });
}
