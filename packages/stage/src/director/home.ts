import { STAGE, clamp, esc, lerp, lifeBusy, lifeRest, nf } from '@rubaru/art';
import { CFG } from '@rubaru/art';
import { IconButton } from '@rubaru/ui';
import { $all, bumpLayout } from '../dom/refs';
import { ANCHORS, CHAPTERS, INPUT, STOPS, TRANSITIONS, chapterStop, stopIndex, transitionSegs } from './stops';
import { EASE, Timeline } from './timeline';
import { SCENES, STORY } from '../story/scenes';
import { cutCover } from './cover';
import { initCarousels } from '../story/carousel';
import { lifeLoop } from '../puppets/life-loop';
import { WorldScene } from '../render/scene';
import { syncDecor } from '../fx/decor';
import { PRIO, ticker } from '../runtime/ticker';
import { Quality } from '../runtime/quality';
import { ARTBOARD, mobileArtboard, homeShell } from './shell';
import { WORLD_THEME } from '../worlds/lengths';

type DirectorPhase = 'IDLE' | 'TRANSITIONING' | 'SETTLING';
interface Playback { complete(): void; kill(): void }
interface DirectorState {
  state: DirectorPhase; index: number; target: number | null; dir: number; tl: Playback | null; owns: boolean; modal: boolean;
  committedAt: number; world: number; p: number; settleT: any; idleT: any;
}
interface WheelBurst { last: number; start: number; acc: number; used: boolean; hist: number[] }
interface TouchGesture { active: boolean; fired?: boolean; x0?: number; y0?: number; t0?: number; axis?: 'x' | 'y' | null; car?: boolean; target?: EventTarget | null }
interface LogEntry { type: string; t: number; state: DirectorPhase; index: number; [k: string]: unknown }

export interface HomepageOptions {
  width?: number; height?: number; mode?: 'd' | 'm';
  start?: number | string; history?: boolean; ambient?: boolean; reducedMotion?: boolean;
  quality?: string | null; rebuild?: boolean;
}

/* ── the live homepage: four worlds on ONE stage, a chapter rail, then the footer ── */
export function mountHomepage(el: HTMLElement & { __rubaru?: any }, o?: HomepageOptions) {
  const opt: HomepageOptions = o || {};
  o = opt;
  if (el.__rubaru) el.__rubaru.destroy();
  let vpW = o.width || el.clientWidth || window.innerWidth, vpH = o.height || el.clientHeight || window.innerHeight;
  const m = o.mode ? o.mode === 'm' : mobileArtboard(vpW, vpH);
  const AW = ARTBOARD[m ? 'm' : 'd'].w, AH = ARTBOARD[m ? 'm' : 'd'].h;
  const names = STORY;
  /* worlds are built on demand: the opening one at mount, the rest when the browser is idle or a move needs them */
  const defs: any[] = [];
  function world(i) { return defs[i] || (defs[i] = SCENES[names[i]](m)); }
  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  /* motion: the OS preference, or the visitor's own choice with the footer motion control (remembered) */
  let motionOff = false;
  try { motionOff = localStorage.getItem('rubaru:motion') === 'off'; } catch (e) { }
  let reduced = o.reducedMotion != null ? !!o.reducedMotion : !!(mq && mq.matches) || motionOff;
  let ambientOn = o.ambient != null ? !!o.ambient : true;          /* character life between chapters (off for tests and reduced motion) */
  const useHistory = o.history != null ? !!o.history : window.top === window;
  /* where to start: an explicit stop, the URL hash (deep link), or the hero */
  let start = typeof o.start === 'number' ? o.start : stopIndex(o.start || '');
  if (start < 0 && useHistory) start = stopIndex((location.hash || '').slice(1));
  if (start < 0) start = 0;

  /* adopt the server-rendered shell when it matches this mode; otherwise build it */
  const ssr = el.querySelector('.rb-vp[data-mode="' + (m ? 'm' : 'd') + '"]');
  let adopted = false;
  if (ssr && !o.rebuild) {
    adopted = true;
    Array.prototype.slice.call(el.querySelectorAll('.rb-vp')).forEach(function (v) { if (v !== ssr) (v.closest('[data-rb-ssr]') || v).remove(); });
    const host = ssr.closest('[data-rb-ssr]'); if (host && host !== el) { el.appendChild(ssr); host.remove(); }
    (ssr as HTMLElement).style.height = vpH + 'px';
    /* ids generated on the client must not collide with the server-rendered world's */
    if (CFG.uid < 100000) CFG.uid = 100000;
  } else {
    el.innerHTML = homeShell({ mode: m ? 'm' : 'd', vpH: vpH, first: -1, motionOff: motionOff, worlds: names.map(function (n) { return { name: n, theme: WORLD_THEME[n], html: null }; }) });
  }
  /* the render layer: every world's SVG is split into static runs (browser-rendered) and live canvas planes */
  const qual = new Quality({ force: o.quality || null, onChange: function () { el.setAttribute('data-quality', qual.name); layout(vpW, vpH); } });
  el.setAttribute('data-quality', qual.name);

  const need = function <T extends Element>(sel: string): T { const x = el.querySelector<T>(sel); if (!x) throw new Error('[stage] homepage shell is missing ' + sel); return x; };
  const vp = need<HTMLElement>('.rb-vp'), home = need<HTMLElement>('.rb-home'), stage = need<HTMLElement>('.rb-stage'), nav = el.querySelector<HTMLElement>('.rb-nav');
  const roots = Array.from(el.querySelectorAll<HTMLElement>('.rb-world')), cutEl = need<HTMLElement>('.rb-cut'), railEl = el.querySelector<HTMLElement>('.rb-rail'), progEl = el.querySelector<HTMLElement>('.rb-progress i'), live = el.querySelector<HTMLElement>('[data-rb-live]');
  const scenes: WorldScene[] = [];
  /* aborted on destroy: tears down listeners owned by helpers (carousels) */
  const abort = new AbortController();
  const memoryArt = new WeakMap<Element, SVGSVGElement>();
  const built = roots.map(function (r) { return r.childElementCount > 0; });
  /* build a world's DOM (if the server did not) and its render layer */
  function ensureWorld(i) {
    if (scenes[i]) return;
    const w = world(i), r = roots[i];
    if (!built[i]) { r.innerHTML = w.html; built[i] = true; }
    r.setAttribute('data-theme', r.getAttribute('data-theme') || w.theme);
    // Keep one original SVG: copying the renderer's split runs stacks them in the lightbox.
    r.querySelectorAll('.rb-memcard').forEach(function (card) {
      const svg = card.querySelector<SVGSVGElement>('.rb-media-img > svg');
      if (svg) memoryArt.set(card, svg.cloneNode(true) as SVGSVGElement);
    });
    scenes[i] = new WorldScene(r, { width: AW, height: AH, staticHooks: w.staticHooks });
    scenes[i].setView(view[0], view[1], view[2], view[3]);
    initCarousels(r, abort.signal);
    $all(r, '.rb-carousel-track').forEach(function (tr) { on(tr, 'scroll', function () { carBusyUntil = now() + INPUT.carouselQuiet; }, { passive: true }); });
  }
  let view = [0, 0, AW, AH];
  let res = 1, activeScenes: number[] = [];
  const themes: string[] = [];
  /* only the visible world (and, during a hand-off, the next one) keeps canvas backing stores */
  function activate(keep) {
    activeScenes.forEach(function (k) { if (keep.indexOf(k) < 0 && scenes[k]) scenes[k].release(); });
    keep.forEach(function (k) { ensureWorld(k); scenes[k].setResolution(res); });
    activeScenes = keep.slice();
  }
  const S: DirectorState = { state: 'IDLE', index: start, target: null, dir: 0, tl: null, owns: true, modal: false, committedAt: 0, world: -1, p: 0, settleT: 0, idleT: 0 };
  let W: WheelBurst = { last: 0, start: 0, acc: 0, used: false, hist: [] }, T: TouchGesture = { active: false }, carBusyUntil = 0, carDown = false, lastInputAt = 0, fromPop = false;
  let logs: LogEntry[] = [], listeners: Array<[EventTarget, string, EventListenerOrEventListenerObject, AddEventListenerOptions | boolean | undefined]> = [];
  /* the last time the visitor did anything (idles slow down and rest when nobody is there) */
  let activeAt = typeof performance !== 'undefined' ? performance.now() : 0;
  function wake() { activeAt = now(); ticker.request(); }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function log(type, d) { logs.push(Object.assign({ type: type, t: Math.round(now()), state: S.state, index: S.index }, d || {})); if (logs.length > 200) logs.shift(); }
  function emit(type, d?) { log(type, d); try { el.dispatchEvent(new CustomEvent('rubaru:' + type, { detail: Object.assign({ index: S.index, state: S.state }, d || {}) })); } catch (e) { } }
  function on(target, type, fn, opt?) { target.addEventListener(type, fn, opt); listeners.push([target, type, fn, opt]); }
  function worldIndex(name) { return names.indexOf(name); }

  /* Keep the complete mobile composition; desktop retains its cover-fit camera. */
  function layout(w, h) {
    vpW = w; vpH = h; bumpLayout();
    const sc = m ? Math.min(vpW / AW, vpH / AH) : Math.max(vpW / AW, vpH / AH), ox = (vpW - AW * sc) / 2, oy = (vpH - AH * sc) / 2;
    vp.style.height = home.style.height = stage.style.height = vpH + 'px';
    roots.forEach(function (r) {
      r.style.transform = 'translate(' + nf(ox) + 'px,' + nf(oy) + 'px) scale(' + (Math.round(sc * 10000) / 10000) + ')';
      // Editorial content stays in the visible portion of the artboard.
      r.style.setProperty('--rb-view-left', nf(Math.max(0, -ox / sc)) + 'px');
      r.style.setProperty('--rb-view-top', nf(Math.max(0, -oy / sc)) + 'px');
      r.style.setProperty('--rb-view-width', nf(Math.min(AW, vpW / sc)) + 'px');
      r.style.setProperty('--rb-view-height', nf(Math.min(AH, vpH / sc)) + 'px');
    });
    const dpr = window.devicePixelRatio || 1;
    res = Math.round(sc * Math.min(dpr, qual.dprCap) * qual.resScale * 1000) / 1000;
    view = m && vpW >= 640 ? [-ox / sc, -oy / sc, vpW / sc, vpH / sc] : [Math.max(0, -ox / sc), Math.max(0, -oy / sc), Math.min(AW, vpW / sc), Math.min(AH, vpH / sc)];
    scenes.forEach(function (sc2) { if (sc2) sc2.setView(view[0], view[1], view[2], view[3]); });
    activate(activeScenes.length ? activeScenes : [S.world >= 0 ? S.world : worldIndex(STOPS[start].w)]);
    cutEl.innerHTML = reduced ? '' : cutCover(Math.round(vpW), Math.round(vpH), m);
    cutEl.classList.toggle('is-fade', reduced);
  }

  /* draw one frame. Only the active world is visible; its update() is a pure function of p */
  function draw(wi, p, clock, rest?) {
    ensureWorld(wi);
    if (wi !== S.world) { roots.forEach(function (r, k) { r.hidden = k !== wi; }); S.world = wi; if (activeScenes.indexOf(wi) < 0) activate(activeScenes.concat([wi])); }
    STAGE.clock = clock == null ? null : clock; STAGE.rest = !!rest;
    try { world(wi).update(roots[wi], p); } finally { STAGE.clock = null; STAGE.rest = false; }
    S.p = p;
    const th = roots[wi].getAttribute('data-theme') || world(wi).theme;
    if (stage.getAttribute('data-theme') !== th) stage.setAttribute('data-theme', th);
    if (themes[wi] !== th) { themes[wi] = th; scenes[wi].themeChanged(); }
    scenes[wi].flush();
    if (railEl && railEl.getAttribute('data-theme') !== th) railEl.setAttribute('data-theme', th);
  }
  function drawStop(i) { const st = STOPS[i]; draw(worldIndex(st.w), st.p, null, true); }

  function chrome() {
    const st = STOPS[S.index], ch = CHAPTERS[st.ch];
    if (railEl) {
      const n = railEl.querySelector('.rb-rail-n b'); if (n) n.textContent = ch.n;
      $all(railEl, '[data-rb-ch]').forEach(function (b, i) { if (i === st.ch) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    }
    if (progEl) progEl.style.transform = 'scaleX(' + nf((S.index + 1) / STOPS.length) + ')';
    if (nav) nav.classList.toggle('is-compact', S.index > 0 || vp.scrollTop > 40);
  }
  function announce() { const st = STOPS[S.index], ch = CHAPTERS[st.ch]; if (live) live.textContent = 'Chapter ' + ch.n + ' of ' + (CHAPTERS.length < 10 ? '0' : '') + CHAPTERS.length + ', ' + ch.label + ': ' + st.label; }
  function waiting(on) { if (railEl) railEl.classList.toggle('is-waiting', on); }

  /* ── state machine ── */
  function canAccept() { return S.state === 'IDLE' || (S.state === 'SETTLING' && now() - S.committedAt >= INPUT.minSettle); }
  function settleNow() { clearTimeout(S.settleT); if (S.state === 'SETTLING') { S.state = 'IDLE'; emit('idle'); armHint(); } }
  function armHint() { clearTimeout(S.idleT); waiting(false); if (S.index < STOPS.length - 1) S.idleT = setTimeout(function () { if (S.state === 'IDLE') waiting(true); }, 2600); }
  function settle() {
    clearTimeout(S.settleT);
    (function check() {
      const t = now();
      if (S.state !== 'SETTLING') return;
      if (t - lastInputAt >= INPUT.settleQuiet && t - S.committedAt >= INPUT.minSettle && !T.active) { S.state = 'IDLE'; emit('idle'); armHint(); }
      else S.settleT = setTimeout(check, 40);
    })();
  }
  function commit(to) {
    S.tl = null; S.index = to; S.target = null; qual.pause();
    lifeRest(now());
    drawStop(to);                                    /* normalise: the stop's exact frame, walkers at rest, no stale layer */
    activate([S.world]);
    syncDecor(roots[S.world], !reduced && qual.tier > 0);
    S.state = 'SETTLING'; S.committedAt = now(); wake();
    chrome(); announce();
    if (useHistory && !fromPop) { try { history.pushState({ rbStop: to }, '', '#' + STOPS[to].id); } catch (e) { } }
    fromPop = false;
    emit('commit', { stop: STOPS[to].id });
    settle();
  }
  function begin(from, to, src, opts?) {
    opts = opts || {};
    clearTimeout(S.settleT); clearTimeout(S.idleT); waiting(false);
    S.state = 'TRANSITIONING'; S.target = to; S.dir = to > from ? 1 : -1;
    lifeBusy(now());
    const cutIt = reduced || opts.cut || Math.abs(to - from) > 1;
    emit('transition', { from: from, to: to, dir: S.dir, src: src, cut: cutIt });
    if (cutIt) { S.tl = cut(to, function () { commit(to); }); return; }
    /* warm every world the move passes through (built and planes allocated) before its first frame */
    const segs = transitionSegs(from, to), need = activeScenes.slice();
    segs.forEach(function (sg) { const k = worldIndex(sg.w); if (need.indexOf(k) < 0) need.push(k); });
    if (need.length !== activeScenes.length) activate(need);
    S.tl = Timeline(segs, function (w, p, ms) { qual.sample(ticker.now); draw(worldIndex(w), p, ms); }, function () { commit(to); }).play();
  }
  /* a cut: cover, draw the target stop, uncover. Squares in full motion; a plain fade when motion is reduced */
  function cut(to, done) {
    let rects = Array.prototype.slice.call(cutEl.querySelectorAll('rect')), th = world(worldIndex(STOPS[to].w)).theme, t0 = 0, off: (() => void) | null = null, over = false, drawn = false;
    const dOut = reduced ? INPUT.fadeOut : INPUT.cutOut, dIn = reduced ? INPUT.fadeIn : INPUT.cutIn;
    cutEl.setAttribute('data-theme', th);
    function setCover(k) {
      if (reduced) { cutEl.style.opacity = String(nf(k)); return; }
      const q = Math.floor(clamp(k, 0, 1) * 10) / 10;   /* stepped, never eased */
      for (let i = 0; i < rects.length; i++) rects[i].style.opacity = +rects[i].getAttribute('data-t') < q || q >= 1 ? 1 : 0;
    }
    function frame(nw) {
      if (over) return false;
      if (!t0) t0 = nw;
      const t = nw - t0;
      if (t < dOut) setCover(t / dOut);
      else { if (!drawn) { setCover(1); drawStop(to); drawn = true; } if (t < dOut + dIn) setCover(1 - (t - dOut) / dIn); else { finish(); return false; } }
      return true;
    }
    function stop() { if (off) { off(); off = null; } }
    function finish() { if (over) return; over = true; stop(); if (!drawn) drawStop(to); setCover(0); if (done) done(); }
    off = ticker.add(frame, PRIO.cut);
    return { complete: finish, kill: function () { over = true; stop(); setCover(0); } };
  }
  function navigate(dir, src) {
    if (S.modal) return false;
    if (!canAccept()) { log('ignored', { src: src, dir: dir }); return false; }
    if (S.state === 'SETTLING') settleNow();
    const to = S.index + dir;
    if (to < 0) { log('edge', { src: src }); return false; }
    if (to >= STOPS.length) { release(src); return false; }
    begin(S.index, to, src);
    return true;
  }
  function go(i, opts) {
    opts = opts || {};
    if (typeof i === 'string') i = stopIndex(i);
    if (!(i >= 0 && i < STOPS.length) || S.modal) return false;
    if (!S.owns || vp.scrollTop > 1) { vp.scrollTop = 0; S.owns = true; }
    if (S.tl) S.tl.complete();                         /* finish what is playing (it commits), then move on */
    if (i === S.index) { chrome(); return true; }
    settleNow();
    begin(S.index, i, opts.src || 'go', { cut: opts.cut != null ? opts.cut : Math.abs(i - S.index) > 1 });
    return true;
  }
  /* past the last stop: hand the page back to native scrolling (the footer) */
  function release(src) {
    log('release', { src: src });
    S.owns = false; waiting(false);
    vp.scrollTo({ top: home.offsetHeight, behavior: reduced ? 'auto' : 'smooth' });
  }

  /* ── input ── */
  function inCarousel(t) { return !!(t && t.closest && t.closest('[data-rb-carousel]')); }
  function carouselBusy(t) { return carDown || t < carBusyUntil; }
  function scrollableY(t, dy) {
    for (let n = t; n && n !== vp && n.nodeType === 1; n = n.parentNode) {
      const cs = getComputedStyle(n);
      if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && n.scrollHeight > n.clientHeight + 1) {
        if (dy > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 1) return true;
        if (dy < 0 && n.scrollTop > 0) return true;
      }
    }
    return false;
  }
  function rising(ad) {
    const h = W.hist; if (h.length < 3) return false;
    const avg = (h[h.length - 1] + h[h.length - 2] + h[h.length - 3]) / 3;
    return ad >= INPUT.risingMin && ad > avg * INPUT.risingRatio;
  }
  function onWheel(e) {
    if (S.modal) { e.preventDefault(); return; }
    const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? vpH : 1, dx = e.deltaX * k, dy = e.deltaY * k, t = now(), ad = Math.abs(dy);
    if (Math.abs(dx) > ad) { if (inCarousel(e.target)) carBusyUntil = t + INPUT.carouselQuiet; return; }   /* horizontal belongs to the carousel */
    /* burst bookkeeping runs even while the footer scrolls natively, so inertia that carries back to the top stays one gesture */
    if (t - W.last > INPUT.burstGap) { W.acc = 0; W.used = false; W.hist = []; W.start = t; }                 /* a new burst = a new gesture */
    else if (W.used && S.owns && S.state !== 'TRANSITIONING' && t - S.committedAt > INPUT.risingAfter && rising(ad)) { W.acc = 0; W.used = false; W.hist = []; W.start = t; }   /* a fresh flick on top of old momentum */
    W.last = t; lastInputAt = t; W.hist.push(ad); if (W.hist.length > 8) W.hist.shift();
    if (!S.owns) return;                                              /* the footer scrolls natively */
    if (scrollableY(e.target, dy)) return;                             /* an inner scroller takes its own wheel */
    e.preventDefault();
    if (W.used) return;                                                /* the rest of a burst that already acted (or inertia) */
    if (carouselBusy(t)) { W.used = true; log('ignored', { src: 'wheel', why: 'carousel' }); return; }
    W.acc += dy;
    if (Math.abs(W.acc) < INPUT.wheelThreshold) return;
    W.used = true;
    if (S.state === 'SETTLING' && W.start > S.committedAt && t - S.committedAt >= INPUT.minSettle) settleNow();
    if (S.state === 'IDLE') navigate(W.acc > 0 ? 1 : -1, 'wheel'); else log('ignored', { src: 'wheel', why: S.state });
  }
  function onTouchStart(e) {
    lastInputAt = now();
    if (S.modal || e.touches.length > 1) { T = { active: true, fired: true }; return; }
    const p = e.touches[0];
    T = { active: true, x0: p.clientX, y0: p.clientY, t0: now(), axis: null, fired: false, car: inCarousel(e.target), target: e.target };
  }
  function onTouchMove(e) {
    if (!T.active) return;
    lastInputAt = now();
    if (T.fired && T.axis === 'y' && S.owns) { e.preventDefault(); return; }
    if (T.fired) return;
    const p = e.touches[0], dx = p.clientX - (T.x0 || 0), dy = p.clientY - (T.y0 || 0);
    if (!T.axis && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) T.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (T.axis === 'x') { if (T.car) carBusyUntil = now() + INPUT.carouselQuiet; return; }   /* the carousel swipes natively */
    if (!S.owns || T.axis !== 'y' || scrollableY(T.target, -dy)) return;
    e.preventDefault();
    if (Math.abs(dy) >= INPUT.swipe) { T.fired = true; navigate(dy < 0 ? 1 : -1, 'touch'); }
  }
  function onTouchEnd() {
    if (!T.active) return;
    T.active = false; lastInputAt = now();
    if (S.state === 'SETTLING') settle();
  }
  function onTouchEndFlick(e) {
    if (T.fired || T.axis !== 'y' || !S.owns || S.modal) return;
    const p = e.changedTouches && e.changedTouches[0]; if (!p) return;
    const dy = p.clientY - (T.y0 || 0), v = Math.abs(dy) / Math.max(1, now() - (T.t0 || 0));
    if (Math.abs(dy) >= INPUT.flickDist && v >= INPUT.flickSpeed) { T.fired = true; navigate(dy < 0 ? 1 : -1, 'touch'); }
  }
  function editable(t) { return !!(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))); }
  function activatable(t) { return !!(t && t.closest && t.closest('button, a, summary, [role="button"]')); }
  function onKey(e) {
    if (e.defaultPrevented || editable(e.target)) return;
    if (S.modal) return;
    const k = e.key, fwd = k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey), back = k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey);
    if (k === ' ' && activatable(e.target)) return;                      /* Space presses the focused button */
    if (!S.owns) return;                                                 /* footer: native keys (reaching the top hands control back) */
    if (fwd || back) { e.preventDefault(); if (e.repeat) return; lastInputAt = now(); navigate(fwd ? 1 : -1, 'key'); return; }
    if (k === 'Home') { e.preventDefault(); go(0, { src: 'key' }); }
    if (k === 'End') { e.preventDefault(); go(STOPS.length - 1, { src: 'key' }); }
  }
  function onScroll() {
    const top = vp.scrollTop <= 1;
    if (top && !S.owns) { S.owns = true; W.used = true; T.fired = true; drawStop(S.index); chrome(); emit('own', { owns: true }); }
    else if (!top && S.owns) { S.owns = false; waiting(false); emit('own', { owns: false }); }
    if (nav) nav.classList.toggle('is-compact', S.index > 0 || vp.scrollTop > 40);
  }

  /* ── the lightbox (Memories): real, usable media cards; the story is locked while it is open ── */
  let lb: HTMLDialogElement | null = null, lbFocus: Element | null = null;
  function openLightbox(k: number) {
    if (lb) return;
    const cards = $all(el, '.rb-world:not([hidden]) .rb-memcard'); if (!cards.length) return;
    S.modal = true; lbFocus = document.activeElement;
    const box = document.createElement('dialog');
    box.className = 'rb-lightbox'; box.setAttribute('aria-label', 'Photos');
    document.body.appendChild(box);
    lb = box;
    function show(i: number) {
      k = (i + cards.length) % cards.length;
      const c = cards[k], t = c.querySelector('.rb-media-title');
      const ratio = Number(getComputedStyle(c.querySelector('.rb-media')!).getPropertyValue('--ratio').trim().split('/').reduce((n, v, i) => i ? n / Number(v) : Number(v), 1)) || 0.8;
      box.innerHTML = '<figure class="rb-lb-card" style="--ratio:' + ratio + '"><div class="rb-lb-img"></div><figcaption><div class="rb-lb-caption"><span class="rb-lb-title">' + esc(t ? t.textContent : '') + '</span><span class="meta">' + (k + 1) + ' / ' + cards.length + '</span></div><div class="rb-lb-controls">' +
        IconButton({ icon: 'arrow-left', label: 'Previous photo', className: 'rb-lb-prev' }) + IconButton({ icon: 'arrow', label: 'Next photo', className: 'rb-lb-next', tone: 'solid' }) + IconButton({ icon: 'close', label: 'Close', className: 'rb-lb-close', tone: 'solid' }) + '</div></figcaption></figure>';
      const art = memoryArt.get(c);
      if (art) {
        const svg = art.cloneNode(true) as SVGSVGElement;
        svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        box.querySelector('.rb-lb-img')!.appendChild(svg);
      }
      const btn = (sel: string) => box.querySelector<HTMLButtonElement>(sel);
      btn('.rb-lb-close')?.addEventListener('click', closeLightbox);
      btn('.rb-lb-prev')?.addEventListener('click', function () { show(k - 1); });
      btn('.rb-lb-next')?.addEventListener('click', function () { show(k + 1); });
      btn('.rb-lb-close')?.focus();
    }
    box.addEventListener('click', function (e) { if (e.target === box) closeLightbox(); });
    box.addEventListener('cancel', function (e) { e.preventDefault(); closeLightbox(); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); show(k - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); show(k + 1); }
      else if (e.key === 'Tab') { const f = Array.from(box.querySelectorAll<HTMLButtonElement>('button')), a = f.indexOf(document.activeElement as HTMLButtonElement); e.preventDefault(); f[(a + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
      e.stopPropagation();
    });
    let swipeX = 0;
    box.addEventListener('touchstart', function (e) { swipeX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) { const dx = e.changedTouches[0].clientX - swipeX; if (Math.abs(dx) > 48) show(k + (dx < 0 ? 1 : -1)); }, { passive: true });
    show(k);
    box.showModal();
    emit('lightbox', { open: true });
  }
  function closeLightbox() {
    if (!lb) return;
    lb.close(); lb.remove(); lb = null; S.modal = false;
    W.used = true; lastInputAt = now();
    if (lbFocus instanceof HTMLElement || lbFocus instanceof SVGElement) lbFocus.focus();
    emit('lightbox', { open: false });
  }

  /* ── wiring ── */
  on(vp, 'wheel', onWheel, { passive: false });
  ['pointermove', 'pointerdown', 'keydown', 'touchstart', 'wheel', 'scroll', 'focusin'].forEach(function (t) { on(t === 'keydown' || t === 'focusin' ? document : vp, t, wake, { passive: true }); });
  on(document, 'visibilitychange', function () { if (!document.hidden) wake(); });
  on(vp, 'touchstart', onTouchStart, { passive: true });
  on(vp, 'touchmove', onTouchMove, { passive: false });
  on(vp, 'touchend', function (e) { onTouchEndFlick(e); onTouchEnd(); }, { passive: true });
  on(vp, 'touchcancel', onTouchEnd, { passive: true });
  on(document, 'keydown', onKey);
  on(vp, 'scroll', onScroll, { passive: true });
  /* the carousel is isolated: dragging it, swiping it or scrolling it sideways never advances the story */
  on(vp, 'pointerdown', function (e) { if (inCarousel(e.target)) carDown = true; lastInputAt = now(); });
  on(window, 'pointerup', function () { if (carDown) { carDown = false; carBusyUntil = now() + INPUT.carouselQuiet; } });
  on(el, 'click', function (e) {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) { const id = a.getAttribute('href').slice(1); if (ANCHORS[id]) { e.preventDefault(); go(ANCHORS[id], { src: 'nav' }); return; } }
    const b = e.target.closest && e.target.closest('[data-rb-ch]');
    if (b) { go(chapterStop(+b.getAttribute('data-rb-ch')), { src: 'rail' }); return; }
    if (e.target.closest && e.target.closest('[data-go]')) { navigate(1, 'button'); return; }
    const mc = e.target.closest && e.target.closest('.rb-memcard');
    if (mc && mc.tagName === 'A') return; // gallery link: let it navigate
    if (mc && mc.tabIndex === 0) { openLightbox(+mc.getAttribute('data-mem')); return; }
    if (e.target.closest && e.target.closest('[data-rb-archive]')) { openLightbox(0); }
  });
  on(el, 'keydown', function (e) { const mc = e.target.closest && e.target.closest('.rb-memcard'); if (mc && mc.tagName !== 'A' && mc.tabIndex === 0 && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openLightbox(+mc.getAttribute('data-mem')); } });
  if (useHistory) on(window, 'popstate', function (e) { const i = e.state && e.state.rbStop != null ? e.state.rbStop : stopIndex((location.hash || '').slice(1)); if (i >= 0 && i !== S.index) { fromPop = true; go(i, { src: 'history' }); } });
  if (mq && o.reducedMotion == null) { const mqf = function () { setMotion(motionOff); }; on(mq, 'change', mqf); }
  /* Resize commits the target before refitting or switching the artboard. */
  let rz = 0;
  if (!o.width) on(window, 'resize', function () {
    clearTimeout(rz);
    rz = setTimeout(function () {
      const w = el.clientWidth || window.innerWidth, h = el.clientHeight || window.innerHeight, mm = o.mode ? o.mode === 'm' : mobileArtboard(w, h);
      if (S.tl) S.tl.complete();
      if (lb) closeLightbox();
      if (mm !== m) { mountHomepage(el, Object.assign({}, o, { start: S.index })); return; }
      layout(w, h); drawStop(S.index); chrome();
      emit('resize', { w: w, h: h });
    }, 120);
  });

  layout(vpW, vpH);
  /* life: ambient motion on its own clock, separate from the narrative timeline */
  STAGE.ambient = ambientOn && !reduced; lifeRest(now());
  const life = lifeLoop(function () { return S.world >= 0 ? [roots[S.world]] : []; }, function () { return S.state === 'TRANSITIONING' || S.modal || !S.owns; },
    function () { if (S.world >= 0) scenes[S.world].flush(); }, function () { return qual.ambientFps; }, function () { return now() - activeAt; });
  /* the world the server rendered (if any) is on screen already, minus its characters, which need the engine */
  const ssrWorld = adopted ? roots.findIndex(function (r, k) { return !r.hidden && built[k]; }) : -1;
  drawStop(start); chrome(); announce(); syncDecor(roots[S.world], !reduced && qual.tier > 0);
  if (adopted) {
    document.documentElement.removeAttribute('data-rb-deep');
    /* the characters arrive: their planes fade in over the server-rendered scene (no fade when motion is off) */
    if (ssrWorld === S.world && !reduced) scenes[S.world].planes.forEach(function (pl) {
      if (pl.puppets.length && pl.canvas.animate) pl.canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: 'cubic-bezier(.2,.7,.2,1)' });
    });
  }
  /* build the remaining worlds when the browser is idle, nearest first (each is one parse + one scene split) */
  let idleH: any = 0;
  const idle = (window as any).requestIdleCallback || function (cb) { return setTimeout(function () { cb({ timeRemaining: function () { return 8; } }); }, 200); };
  function prefetch() {
    const order = names.map(function (_, i) { return i; }).sort(function (a, b) { return Math.abs(a - S.world) - Math.abs(b - S.world) || b - a; });
    const next = order.find(function (i) { return !scenes[i]; });
    if (next == null) return;
    idleH = idle(function () { if (!el.__rubaru) return; if (S.state !== 'TRANSITIONING') ensureWorld(next); prefetch(); }, { timeout: 4000 });
  }
  prefetch();
  /* WCAG 2.2.2: ambient motion lasts more than 5 s, so it can be paused (and the choice is remembered) */
  function setMotion(off) {
    motionOff = off;
    try { localStorage.setItem('rubaru:motion', off ? 'off' : 'on'); } catch (e) { }
    document.documentElement.setAttribute('data-motion', off ? 'off' : 'on');
    reduced = opt.reducedMotion != null ? !!opt.reducedMotion : !!(mq && mq.matches) || off;
    STAGE.ambient = ambientOn && !reduced;
    layout(vpW, vpH); if (S.state !== 'TRANSITIONING') drawStop(S.index);
    syncDecor(roots[S.world], !reduced && qual.tier > 0);
    wake();
    emit('motion', { off: off });
  }
  if (motionOff) document.documentElement.setAttribute('data-motion', 'off');
  if (useHistory) { try { history.replaceState({ rbStop: start }, '', '#' + STOPS[start].id); } catch (e) { } }
  armHint();

  const api = {
    el: el, viewport: vp, stops: STOPS, chapters: CHAPTERS, transitions: TRANSITIONS, mode: m ? 'm' : 'd',
    state: function () { return S.state; }, index: function () { return S.index; }, stop: function () { return STOPS[S.index].id; },
    owns: function () { return S.owns; }, reduced: function () { return reduced; }, modal: function () { return S.modal; },
    next: function () { return navigate(1, 'api'); }, prev: function () { return navigate(-1, 'api'); }, go: go,
    log: logs, openLightbox: openLightbox, closeLightbox: closeLightbox,
    /* test hook: draw the frame a transition shows at `ms` (deterministic; does not change state) */
    frameAt: function (from, to, ms) {
      let segs = transitionSegs(from, to), acc = 0, total = 0; segs.forEach(function (s) { total += s.d; });
      ms = clamp(ms, 0, total);
      for (let i = 0; i < segs.length; i++) { const q = segs[i]; if (ms <= acc + q.d || i === segs.length - 1) { draw(worldIndex(q.w), lerp(q.a, q.b, (EASE[q.e] || EASE.inOut)(clamp((ms - acc) / q.d, 0, 1))), ms); return total; } acc += q.d; }
      return total;
    },
    drawStop: function (i) { drawStop(i); },
    motion: function (off) { if (off == null) return !motionOff; setMotion(!off); return !motionOff; },
    built: function () { return scenes.map(function (x) { return !!x; }); },
    quality: function () { return qual.name; },
    scenes: scenes,
    /* ambient life on/off (tests switch it off so settled frames are deterministic) */
    ambient: function (on) { if (on == null) return STAGE.ambient; STAGE.ambient = !!on && !reduced; ambientOn = !!on; if (S.state !== 'TRANSITIONING') drawStop(S.index); wake(); return STAGE.ambient; },
    destroy: function () {
      if (lb) closeLightbox();
      if (S.tl) S.tl.kill(); clearTimeout(S.settleT); clearTimeout(S.idleT); clearTimeout(rz); life.stop();
      scenes.forEach(function (sc2) { if (sc2) sc2.destroy(); });
      if (idleH) (window.cancelIdleCallback || clearTimeout)(idleH);
      listeners.forEach(function (l) { l[0].removeEventListener(l[1], l[2], l[3]); }); listeners = [];
      abort.abort();
      el.__rubaru = null;
    }
  };
  el.__rubaru = api;
  return api;
}
