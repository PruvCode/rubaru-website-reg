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

const CHAPTERS = [
  { n: '01', id: 'arrival', label: 'Arrival' }, { n: '02', id: 'new-people', label: 'New people' }, { n: '03', id: 'senior', label: 'The senior' },
  { n: '04', id: 'connect', label: 'Connect' }, { n: '05', id: 'explore', label: 'Explore' }, { n: '06', id: 'events', label: 'Events' },
  { n: '07', id: 'belong', label: 'Belong' }, { n: '08', id: 'memories', label: 'Memories' }, { n: '09', id: 'stories', label: 'Stories' }
];
/* the stable frames, in order. beat = the storyboard beat(s) the stop resolves */
const STOPS = [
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
   kind: graphic 250–500 · simple 700–1100 · character 1100–2000 · cinematic 1500–2200 · performance 2600–3700 (a complete piece of acting:
   the arrival, the senior meeting in two gestures, the walk together). Performances run on linear time because the acting inside them
   carries its own eases (anticipation, overshoot, settle), and walkers' feet are tied to the ground. The finale (2.8 s) is the payoff. */
const TRANSITIONS = [
  { kind: 'performance', lead: 'Character', seg: [['gate', 0, 1, 2900, 'linear'], ['quad', 0, 0.04, 320, 'out']] },
  { kind: 'character', lead: 'Type', seg: [['quad', 0.04, 0.282, 2000, 'linear']] },
  { kind: 'performance', lead: 'Character', seg: [['quad', 0.282, 0.33, 420, 'out'], ['hold', 160], ['quad', 0.33, 0.47, 3100, 'linear']] },
  { kind: 'performance', lead: 'Character', seg: [['quad', 0.47, 0.578, 2600, 'linear']] },
  { kind: 'performance', lead: 'Character', seg: [['quad', 0.578, 0.86, 3000, 'linear']] },
  { kind: 'cinematic', lead: 'Environment', seg: [['quad', 0.86, 1, 760, 'in'], ['fest', 0, 0.12, 1300, 'out']] },
  { kind: 'cinematic', lead: 'Graphic', seg: [['fest', 0.12, 0.5, 2200, 'inOut']] },
  { kind: 'performance', lead: 'Character', seg: [['fest', 0.5, 1, 700, 'in'], ['steps', 0, 0.245, 2800, 'linear']] },
  { kind: 'performance', lead: 'Character', seg: [['steps', 0.245, 0.44, 2400, 'linear']] },
  { kind: 'character', lead: 'Character', seg: [['steps', 0.44, 0.61, 2000, 'linear']] },
  { kind: 'performance', lead: 'Character', seg: [['steps', 0.61, 0.8, 2800, 'linear']] },
  { kind: 'finale', lead: 'Character', seg: [['steps', 0.8, 0.945, 2400, 'linear'], ['steps', 0.945, 1, 900, 'out']] }
];
const EASE = {
  linear: function (t) { return t; },
  in: function (t) { return 1 - Math.cos(t * Math.PI / 2); },
  out: function (t) { return 1 - Math.pow(1 - t, 3); },
  inOut: function (t) { return (1 - Math.cos(t * Math.PI)) / 2; }
};
/* input tuning (px are CSS px after deltaMode normalisation; times in ms) */
const INPUT = { wheelThreshold: 36, burstGap: 200, settleQuiet: 220, minSettle: 160, risingAfter: 380, risingRatio: 2.2, risingMin: 24, swipe: 48, flickDist: 24, flickSpeed: 0.45, reverseSpeed: 0.6, cutOut: 300, cutIn: 380, fadeOut: 160, fadeIn: 220, carouselQuiet: 320 };
/* nav / footer anchors → stops */
const ANCHORS = { top: 'hero', about: 'senior', events: 'events', media: 'memories', community: 'community', join: 'stories' };
function stopIndex(id) { for (let i = 0; i < STOPS.length; i++) if (STOPS[i].id === id) return i; return -1; }
function chapterStop(ch) { for (let i = 0; i < STOPS.length; i++) if (STOPS[i].ch === ch) return i; return 0; }

/* the segments for one step, forwards or backwards (backwards: reversed, holds dropped, eases mirrored, 0.6× time) */
function transitionSegs(from, to) {
  let fwd = to > from, tr = TRANSITIONS[Math.min(from, to)], out = [], last = null;
  tr.seg.forEach(function (s) {
    if (s[0] === 'hold') { if (last) out.push({ w: last.w, a: last.b, b: last.b, d: s[1], e: 'linear', hold: true }); return; }
    last = { w: s[0], a: s[1], b: s[2], d: s[3], e: s[4] }; out.push(last);
  });
  if (fwd) return out;
  const mirror = { in: 'out', out: 'in', inOut: 'inOut', linear: 'linear' };
  return out.filter(function (s) { return !s.hold; }).reverse().map(function (s) { return { w: s.w, a: s.b, b: s.a, d: Math.round(s.d * INPUT.reverseSpeed), e: mirror[s.e] || 'inOut' }; });
}

/* a timeline: segments back to back on a rAF clock. draw(world, p, ms) renders a frame; done() commits */
function Timeline(segs, draw, done) {
  let total = 0; segs.forEach(function (s) { total += s.d; });
  let t0 = 0, raf = 0, over = false, self = { duration: total };
  function frame(now) {
    if (over) return;
    if (!t0) t0 = now;
    const t = now - t0;
    if (t >= total) { finish(); return; }
    for (let i = 0, acc = 0; i < segs.length; i++) {
      const s = segs[i];
      if (t < acc + s.d) { draw(s.w, lerp(s.a, s.b, (EASE[s.e] || EASE.inOut)(clamp((t - acc) / s.d, 0, 1))), t); break; }
      acc += s.d;
    }
    raf = requestAnimationFrame(frame);
  }
  function finish() { if (over) return; over = true; cancelAnimationFrame(raf); const z = segs[segs.length - 1]; draw(z.w, z.b, total); if (done) done(); }
  self.play = function () { raf = requestAnimationFrame(frame); return self; };
  self.complete = finish;                                 /* jump to the end state and commit (resize, nav during a transition) */
  self.kill = function () { over = true; cancelAnimationFrame(raf); };
  return self;
}

/* a cover used by cuts: a grid of squares (pixel language) or a plain fade when motion is reduced */
function cutCover(w, h, m) {
  let cell = m ? 32 : 48, cols = Math.ceil(w / cell), rows = Math.ceil(h / cell), r = rng(7), out = '';
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const t = (x / cols) * 0.35 + r() * 0.65;
    out += '<rect x="' + x * cell + '" y="' + y * cell + '" width="' + (cell + 0.5) + '" height="' + (cell + 0.5) + '" data-t="' + (Math.round(t * 1000) / 1000) + '" style="opacity:0"/>';
  }
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">' + out + '</svg>';
}

/* ── the live homepage: four worlds on ONE stage, a chapter rail, then the footer ── */
function mountHomepage(el, o) {
  o = o || {};
  if (el.__rubaru) el.__rubaru.destroy();
  let vpW = o.width || el.clientWidth || window.innerWidth, vpH = o.height || el.clientHeight || window.innerHeight;
  const m = o.mode ? o.mode === 'm' : vpW < 640;
  const AW = m ? 390 : 1440, AH = m ? 844 : 900;
  const names = STORY, list = names.map(function (n) { return SCENES[n](m); });
  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  let reduced = o.reducedMotion != null ? !!o.reducedMotion : !!(mq && mq.matches);
  let ambientOn = o.ambient != null ? !!o.ambient : true;          /* character life between chapters (off for tests and reduced motion) */
  const useHistory = o.history != null ? !!o.history : window.top === window;
  /* where to start: an explicit stop, the URL hash (deep link), or the hero */
  let start = typeof o.start === 'number' ? o.start : stopIndex(o.start || '');
  if (start < 0 && useHistory) start = stopIndex((location.hash || '').slice(1));
  if (start < 0) start = 0;

  const rail = m ? '<div class="rb-progress" aria-hidden="true"><i></i></div>'
    : '<nav class="rb-rail" aria-label="Story chapters" data-theme="light"><p class="rb-rail-n meta"><b>01</b> / ' + (CHAPTERS.length < 10 ? '0' : '') + CHAPTERS.length + '</p><ol>' +
      CHAPTERS.map(function (c, i) { return '<li><button type="button" data-rb-ch="' + i + '" aria-label="Chapter ' + c.n + ': ' + esc(c.label) + '"><i></i></button></li>'; }).join('') +
      '</ol><span class="rb-rail-hint" aria-hidden="true">' + icon('arrow-down', 14) + '</span></nav>';
  let html = '<div class="rb-vp" tabindex="-1" style="height:' + vpH + 'px"><div class="rb-navwrap' + (m ? ' is-m' : '') + '">' + Navbar({ mobile: m }) + '</div><div class="rb-page">' +
    '<section class="rb-home" id="top" aria-label="The Rubaru story" aria-roledescription="story" style="position:relative;height:' + vpH + 'px"><div class="rb-stage" style="height:' + vpH + 'px">';
  list.forEach(function (w, i) { html += '<div class="rb-world" data-w="' + i + '" id="w-' + w.name + '" data-theme="' + w.theme + '" hidden style="width:' + AW + 'px;height:' + AH + 'px;transform-origin:0 0">' + w.html + '</div>'; });
  html += '<div class="rb-cut" aria-hidden="true"></div>' + rail + '<p class="rb-sr" aria-live="polite" data-rb-live></p></div></section>' + Footer({ size: m ? 'm' : 'd' }) + '</div></div>';
  el.innerHTML = html;

  const vp = el.querySelector('.rb-vp'), home = el.querySelector('.rb-home'), stage = el.querySelector('.rb-stage'), nav = el.querySelector('.rb-nav');
  const roots = $all(el, '.rb-world'), cutEl = el.querySelector('.rb-cut'), railEl = el.querySelector('.rb-rail'), progEl = el.querySelector('.rb-progress i'), live = el.querySelector('[data-rb-live]');
  const S = { state: 'IDLE', index: start, target: null, dir: 0, tl: null, owns: true, modal: false, committedAt: 0, world: -1, p: 0, settleT: 0, idleT: 0 };
  let W = { last: 0, start: 0, acc: 0, used: false, hist: [] }, T = { active: false }, carBusyUntil = 0, carDown = false, lastInputAt = 0, fromPop = false;
  let logs = [], listeners = [];
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function log(type, d) { logs.push(Object.assign({ type: type, t: Math.round(now()), state: S.state, index: S.index }, d || {})); if (logs.length > 200) logs.shift(); }
  function emit(type, d) { log(type, d); try { el.dispatchEvent(new CustomEvent('rubaru:' + type, { detail: Object.assign({ index: S.index, state: S.state }, d || {}) })); } catch (e) { } }
  function on(target, type, fn, opt) { target.addEventListener(type, fn, opt); listeners.push([target, type, fn, opt]); }
  function worldIndex(name) { return names.indexOf(name); }

  /* layout: cover-fit the artboard in the viewport */
  function layout(w, h) {
    vpW = w; vpH = h;
    const sc = Math.max(vpW / AW, vpH / AH), ox = (vpW - AW * sc) / 2, oy = (vpH - AH * sc) / 2;
    vp.style.height = home.style.height = stage.style.height = vpH + 'px';
    roots.forEach(function (r) { r.style.transform = 'translate(' + nf(ox) + 'px,' + nf(oy) + 'px) scale(' + (Math.round(sc * 10000) / 10000) + ')'; });
    cutEl.innerHTML = reduced ? '' : cutCover(Math.round(vpW), Math.round(vpH), m);
    cutEl.classList.toggle('is-fade', reduced);
  }

  /* draw one frame. Only the active world is visible; its update() is a pure function of p */
  function draw(wi, p, clock, rest) {
    if (wi !== S.world) { roots.forEach(function (r, k) { r.hidden = k !== wi; }); S.world = wi; }
    STAGE.clock = clock == null ? null : clock; STAGE.rest = !!rest;
    try { list[wi].update(roots[wi], p); } finally { STAGE.clock = null; STAGE.rest = false; }
    S.p = p;
    const th = roots[wi].getAttribute('data-theme') || list[wi].theme;
    if (railEl && railEl.getAttribute('data-theme') !== th) railEl.setAttribute('data-theme', th);
  }
  function drawStop(i) { const st = STOPS[i]; draw(worldIndex(st.w), st.p, null, true); }

  function chrome() {
    const st = STOPS[S.index], ch = CHAPTERS[st.ch];
    if (railEl) {
      railEl.querySelector('.rb-rail-n b').textContent = ch.n;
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
    S.tl = null; S.index = to; S.target = null;
    lifeRest(now());
    drawStop(to);                                    /* normalise: the stop's exact frame, walkers at rest, no stale layer */
    S.state = 'SETTLING'; S.committedAt = now();
    chrome(); announce();
    if (useHistory && !fromPop) { try { history.pushState({ rbStop: to }, '', '#' + STOPS[to].id); } catch (e) { } }
    fromPop = false;
    emit('commit', { stop: STOPS[to].id });
    settle();
  }
  function begin(from, to, src, opts) {
    opts = opts || {};
    clearTimeout(S.settleT); clearTimeout(S.idleT); waiting(false);
    S.state = 'TRANSITIONING'; S.target = to; S.dir = to > from ? 1 : -1;
    lifeBusy(now());
    const cutIt = reduced || opts.cut || Math.abs(to - from) > 1;
    emit('transition', { from: from, to: to, dir: S.dir, src: src, cut: cutIt });
    if (cutIt) { S.tl = cut(to, function () { commit(to); }); return; }
    S.tl = Timeline(transitionSegs(from, to), function (w, p, ms) { draw(worldIndex(w), p, ms); }, function () { commit(to); }).play();
  }
  /* a cut: cover, draw the target stop, uncover. Squares in full motion; a plain fade when motion is reduced */
  function cut(to, done) {
    let rects = $all(cutEl, 'rect'), th = list[worldIndex(STOPS[to].w)].theme, t0 = 0, raf = 0, over = false, drawn = false;
    const dOut = reduced ? INPUT.fadeOut : INPUT.cutOut, dIn = reduced ? INPUT.fadeIn : INPUT.cutIn;
    cutEl.setAttribute('data-theme', th);
    function setCover(k) {
      if (reduced) { cutEl.style.opacity = nf(k); return; }
      const q = Math.floor(clamp(k, 0, 1) * 10) / 10;   /* stepped, never eased */
      for (let i = 0; i < rects.length; i++) rects[i].style.opacity = +rects[i].getAttribute('data-t') < q || q >= 1 ? 1 : 0;
    }
    function frame(nw) {
      if (over) return;
      if (!t0) t0 = nw;
      const t = nw - t0;
      if (t < dOut) setCover(t / dOut);
      else { if (!drawn) { setCover(1); drawStop(to); drawn = true; } if (t < dOut + dIn) setCover(1 - (t - dOut) / dIn); else { finish(); return; } }
      raf = requestAnimationFrame(frame);
    }
    function finish() { if (over) return; over = true; cancelAnimationFrame(raf); if (!drawn) drawStop(to); setCover(0); if (done) done(); }
    raf = requestAnimationFrame(frame);
    return { complete: finish, kill: function () { over = true; cancelAnimationFrame(raf); setCover(0); } };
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
    const p = e.touches[0], dx = p.clientX - T.x0, dy = p.clientY - T.y0;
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
    const dy = p.clientY - T.y0, v = Math.abs(dy) / Math.max(1, now() - T.t0);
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
  let lb = null, lbFocus = null;
  function openLightbox(k) {
    const cards = $all(el, '.rb-world:not([hidden]) .rb-memcard'); if (!cards.length) return;
    S.modal = true; lbFocus = document.activeElement;
    lb = document.createElement('div'); lb.className = 'rb-lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photos');
    stage.appendChild(lb);
    function show(i) {
      k = (i + cards.length) % cards.length;
      const c = cards[k], img = c.querySelector('.rb-media-img'), t = c.querySelector('.rb-media-title'), mm = c.querySelector('figcaption .meta');
      lb.innerHTML = '<figure class="rb-lb-card"><div class="rb-lb-img">' + (img ? img.innerHTML : '') + '</div><figcaption><span class="heading-sm">' + esc(t ? t.textContent : '') + '</span><span class="meta">' + esc(mm ? mm.textContent : '') + ' · ' + (k + 1) + ' / ' + cards.length + '</span></figcaption></figure>' +
        IconButton({ icon: 'close', label: 'Close', className: 'rb-lb-close', tone: 'solid' }) + IconButton({ icon: 'arrow-left', label: 'Previous photo', className: 'rb-lb-prev' }) + IconButton({ icon: 'arrow', label: 'Next photo', className: 'rb-lb-next', tone: 'solid' });
      lb.querySelector('.rb-lb-close').addEventListener('click', closeLightbox);
      lb.querySelector('.rb-lb-prev').addEventListener('click', function () { show(k - 1); });
      lb.querySelector('.rb-lb-next').addEventListener('click', function () { show(k + 1); });
      lb.querySelector('.rb-lb-close').focus();
    }
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); show(k - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); show(k + 1); }
      else if (e.key === 'Tab') { const f = $all(lb, 'button'), a = f.indexOf(document.activeElement); e.preventDefault(); f[(a + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
      e.stopPropagation();
    });
    show(k);
    emit('lightbox', { open: true });
  }
  function closeLightbox() {
    if (!lb) return;
    lb.parentNode.removeChild(lb); lb = null; S.modal = false;
    W.used = true; lastInputAt = now();
    if (lbFocus && lbFocus.focus) lbFocus.focus();
    emit('lightbox', { open: false });
  }

  /* ── wiring ── */
  on(vp, 'wheel', onWheel, { passive: false });
  on(vp, 'touchstart', onTouchStart, { passive: true });
  on(vp, 'touchmove', onTouchMove, { passive: false });
  on(vp, 'touchend', function (e) { onTouchEndFlick(e); onTouchEnd(); }, { passive: true });
  on(vp, 'touchcancel', onTouchEnd, { passive: true });
  on(document, 'keydown', onKey);
  on(vp, 'scroll', onScroll, { passive: true });
  /* the carousel is isolated: dragging it, swiping it or scrolling it sideways never advances the story */
  on(vp, 'pointerdown', function (e) { if (inCarousel(e.target)) carDown = true; lastInputAt = now(); });
  on(window, 'pointerup', function () { if (carDown) { carDown = false; carBusyUntil = now() + INPUT.carouselQuiet; } });
  $all(el, '.rb-carousel-track').forEach(function (tr) { on(tr, 'scroll', function () { carBusyUntil = now() + INPUT.carouselQuiet; }, { passive: true }); });
  on(el, 'click', function (e) {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) { const id = a.getAttribute('href').slice(1); if (ANCHORS[id]) { e.preventDefault(); go(ANCHORS[id], { src: 'nav' }); return; } }
    const b = e.target.closest && e.target.closest('[data-rb-ch]');
    if (b) { go(chapterStop(+b.getAttribute('data-rb-ch')), { src: 'rail' }); return; }
    if (e.target.closest && e.target.closest('[data-go]')) { navigate(1, 'button'); return; }
    const mc = e.target.closest && e.target.closest('.rb-memcard');
    if (mc && mc.tabIndex === 0) { openLightbox(+mc.getAttribute('data-mem')); return; }
    if (e.target.closest && e.target.closest('[data-rb-archive]')) { openLightbox(0); }
  });
  on(el, 'keydown', function (e) { const mc = e.target.closest && e.target.closest('.rb-memcard'); if (mc && mc.tabIndex === 0 && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openLightbox(+mc.getAttribute('data-mem')); } });
  if (useHistory) on(window, 'popstate', function (e) { const i = e.state && e.state.rbStop != null ? e.state.rbStop : stopIndex((location.hash || '').slice(1)); if (i >= 0 && i !== S.index) { fromPop = true; go(i, { src: 'history' }); } });
  if (mq && o.reducedMotion == null) { const mqf = function () { reduced = mq.matches; STAGE.ambient = ambientOn && !reduced; layout(vpW, vpH); drawStop(S.index); }; if (mq.addEventListener) on(mq, 'change', mqf); }
  /* resize: never leave a half-finished frame. Finish into the target stop, then re-fit (or rebuild across the 640px break) */
  let rz = 0;
  if (!o.width) on(window, 'resize', function () {
    clearTimeout(rz);
    rz = setTimeout(function () {
      const w = el.clientWidth || window.innerWidth, h = el.clientHeight || window.innerHeight, mm = o.mode ? o.mode === 'm' : w < 640;
      if (S.tl) S.tl.complete();
      if (lb) closeLightbox();
      if (mm !== m) { mountHomepage(el, Object.assign({}, o, { start: S.index })); return; }
      layout(w, h); drawStop(S.index); chrome();
      emit('resize', { w: w, h: h });
    }, 120);
  });

  initCarousels(el);
  layout(vpW, vpH);
  /* life: ambient motion on its own clock, separate from the narrative timeline */
  STAGE.ambient = ambientOn && !reduced; lifeRest(now());
  const life = lifeLoop(function () { return S.world >= 0 ? [roots[S.world]] : []; }, function () { return S.state === 'TRANSITIONING' || S.modal || !S.owns; });
  drawStop(start); chrome(); announce();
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
    /* ambient life on/off (tests switch it off so settled frames are deterministic) */
    ambient: function (on) { if (on == null) return STAGE.ambient; STAGE.ambient = !!on && !reduced; ambientOn = !!on; if (S.state !== 'TRANSITIONING') drawStop(S.index); return STAGE.ambient; },
    destroy: function () {
      if (S.tl) S.tl.kill(); clearTimeout(S.settleT); clearTimeout(S.idleT); clearTimeout(rz); life.stop();
      listeners.forEach(function (l) { l[0].removeEventListener(l[1], l[2], l[3]); }); listeners = [];
      el.__rubaru = null;
    }
  };
  el.__rubaru = api;
  return api;
}
