/* ── 07 page: world frames, world cards, the live homepage (one stage), event pages ── */
const SCENES = { gate: worldGate, quad: worldQuad, fest: worldFest, steps: worldSteps };
const STORY = ['gate', 'quad', 'fest', 'steps'];
const WORLD_NAMES = { gate: ['A', 'The Gate', 'Morning · parchment'], quad: ['B', 'The Quad', 'Day → dusk'], fest: ['C', 'The Fest Ground', 'Night · forest'], steps: ['D', 'The Steps', 'Golden hour · parchment'] };
/* the 13 beats: [n, world, key progress inside that world, title, what happens] */
const BEATS = [
  ['01', 'gate', 0.02, 'New here?', 'Alone at the gate, from behind. Both hands on the straps; he breathes, glances round.'],
  ['02', 'gate', 0.5, 'Enter campus', 'He hitches the straps, looks left and right, lifts his head, and walks in through the parting gate.'],
  ['03', 'quad', 0.284, 'New everything', 'Passers wipe the words in; he follows them with his eyes, then everything stops: Good.'],
  ['04', 'quad', 0.52, 'The senior', 'The senior notices him mid-stride, stops, waves; he turns, hesitates; the senior points the way; he relaxes.'],
  ['05', 'quad', 0.84, 'Connect', 'They walk off together. Dusk rises, lamps catch. Introductions; the musician laughs, the photographer shoots.'],
  ['06', 'fest', 0.2, 'Explore', 'They stop for the mic; the musician strolls past with his guitar; each object breaks into pixels and rebuilds as the next.'],
  ['07', 'fest', 0.5, 'Events', 'The last pixel burst rebuilds as the first card. The carousel lands and is live; the dancers inside the cards move.'],
  ['08', 'fest', 0.66, 'Out of the card', 'He steps out of the card in view; the night washes to cream.'],
  ['09', 'steps', 0.245, 'Belong', 'The group forms: two waiting, two arriving from one side, one from the other. He is open now.'],
  ['10', 'steps', 0.44, 'Memories', 'Four flashes, four reactions; her photos land as a gallery you can open.'],
  ['11', 'steps', 0.61, 'Community', 'They shuffle in around him; labels flicker and leave.'],
  ['12', 'steps', 0.8, 'You came as strangers', 'Back on the Beat 01 axis. Five sit. A gap. He stands where he stood at the gate.'],
  ['13', 'steps', 0.93, 'You leave with stories', 'The senior pats the seat, the musician shuffles over; he sits; an arm goes round him. The photo.']
];
const MOTION = {
  gate: { key: 0.02, frames: [0.06, 0.17, 0.5, 0.93], notes: [
    ['Stop · hero', 'NEW / HERE? and the CTAs. He is a live rig: he breathes, blinks, glances over his shoulder, hitches his straps. The world waits for the first scroll.'],
    ['0–36% (1 s)', 'The performance: he hitches the straps (anticipation), lets them settle (overshoot), looks left and right through his side view, lifts his head, shifts his weight. The camera pushes in ×1.12; the gate halves start to part.'],
    ['36–95%', 'He walks into depth on four planted steps, the pack swaying over each one; scale 1 → .33. Three strangers cross between him and the gate, their feet planted too.'],
    ['86–100% → Quad', 'Through the gate: the halves fly off, foliage rushes past (×1.3), a parchment pixel wash covers the frame and lifts on the quad. 3.2 s in all.']] },
  quad: { key: 0.578, frames: [0.04, 0.17, 0.28, 0.39, 0.459, 0.515, 0.578, 0.86], notes: [
    ['Stop · campus → new people (2 s)', 'He follows a passer with his eyes, turns and takes two steps in at the ground\'s pace. A near stranger wipes in NEW PEOPLE., a building trucks past for NEW PLACE., another passer for NEW EVERYTHING. He stops facing the campus.'],
    ['→ the senior (3.7 s)', 'The lines collapse into "Good." Then the senior walks in, notices him mid-stride, stops on a planted step, shifts his weight, anticipates and waves. The fresher startles and turns his head. The camera pushes in on the pair. Stops on "You new here?"'],
    ['→ welcome (2.6 s)', 'His body follows his head; half a step back, hand to his neck. The senior nods, steps closer, points over his shoulder at the campus. He looks, then relaxes and smiles. Stops on the two of them.'],
    ['→ connect (3 s) → World C', 'They walk off together, the camera tracking with them; dusk rises, lamps catch one by one. The musician waves and laughs, the photographer shoots, the senior introduces him. The underline drops and becomes the path.']] },
  fest: { key: 0.5, frames: [0.06, 0.12, 0.2, 0.28, 0.36, 0.39, 0.43, 0.5, 0.56, 0.66, 0.8, 0.95], notes: [
    ['Stop · explore', 'They walk in and stop as the microphone drops; both look up, the senior points at it. EXPLORE. sits behind them.'],
    ['→ events (2.2 s)', 'The musician strolls past close to the camera with his guitar. The mic breaks into pixels and rebuilds as a ticket; dandiya cross as a wipe (he flinches, then laughs); a controller, and the gamer waves them over; a camera; a last burst flies into the first card.'],
    ['Stop · events', 'The other cards slide in after it. WHAT\'S HAPPENING? The carousel is fully live: drag, swipe, arrows, sideways scroll. The Freshers Party and Garba dancers move inside their cards. None of it moves the story.'],
    ['→ World D', 'A vertical scroll: the cards leave, the one in view stays, he steps out of it into the morning, and a cream pixel wash hands over to the steps.']] },
  steps: { key: 1, frames: [0.06, 0.15, 0.245, 0.3, 0.36, 0.44, 0.61, 0.7, 0.8, 0.84, 0.9, 1], notes: [
    ['→ belong (3.5 s)', 'He walks in alone (You came here knowing nobody.). The senior and the dancer arrive from one side, the musician from the other, each on their own walk; the gamer looks up and waves; the photographer snaps a candid. BELONG. resolves on a loose group, not a line-up.'],
    ['→ memories (2.4 s)', 'The photographer steps out to frame them. Four flashes, four reactions (the laugh, the party, garba, the gang); each photo pops out of her camera and lands in a gallery. Stop: the cards open the lightbox.'],
    ['→ community (2 s)', 'The gallery gathers into a stack; they shuffle in around him; labels flicker in and leave, only people stay.'],
    ['→ strangers (2.8 s) → stories (3.3 s)', 'Five walk down to the step toward us, turn and sit, leaving a gap; he becomes the Beat 01 figure. Next scroll: the senior turns and pats the seat, the musician shuffles over, he walks up, drops his bag and sits; an arm goes round him; the photo; the camera pulls back. YOU LEAVE WITH STORIES. Join.']] }
};

function sceneDOM(name, m, p, extraStyle) {
  const sc = SCENES[name](m);
  const html = '<section class="rb-scene" data-theme="' + sc.theme + '" style="position:relative;width:' + sc.w + 'px;height:' + sc.h + 'px;overflow:hidden;' + (extraStyle || '') + '"><div class="rb-art" data-theme="' + sc.theme + '" style="width:' + sc.w + 'px;height:' + sc.h + 'px;background:var(--canvas)">' + sc.html + '</div></section>';
  return { sc: sc, html: html };
}
/* mount one world frame at progress p into el */
function mountScene(el, name, o) {
  o = o || {};
  const d = sceneDOM(name, o.mode === 'm', 0, o.style);
  el.innerHTML = d.html;
  const root = el.querySelector('.rb-art');
  const p = o.p == null ? (MOTION[name] || {}).key || 0 : o.p;
  initCarousels(el);
  d.sc.update(root, p);
  return d.sc;
}
/* a world card: the key frame big, then one keyframe per beat and transition, then motion notes */
function mountSceneCard(el, name, o) {
  o = o || {};
  const m = o.mode === 'm', mo = MOTION[name], sc = SCENES[name](m), wn = WORLD_NAMES[name];
  const W = o.width || 1440, frames = mo.frames, per = Math.min(4, frames.length);
  const fw = (W - 128 - (per - 1) * 20) / per, k = fw / sc.w, fh = sc.h * k;
  const beatAt = function (f) { let b = BEATS.filter(function (x) { return x[1] === name; }), lab = ''; sc.beats.forEach(function (bb) { if (f >= bb[2] && f <= bb[3]) lab = bb[0] + ' · ' + bb[1]; }); return lab; };
  let out = '<div class="rb-scard" style="width:' + W + 'px;background:var(--canvas)">';
  out += '<div data-main></div>';
  out += '<div style="padding:36px 64px 48px;background:var(--cream-50);color:var(--forest-950)" data-theme="light"><div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:18px"><p class="meta" style="margin:0;color:var(--terracotta-700)">World ' + wn[0] + ' · ' + wn[1] + ' · ' + wn[2] + ' · stops: ' + STOPS.filter(function (x) { return x.w === name; }).map(function (x) { return x.id; }).join(', ') + '</p><p class="meta" style="margin:0;color:#465950">Beats ' + sc.beats.map(function (b) { return b[0]; }).join(' · ') + '</p></div>';
  out += '<div style="display:grid;grid-template-columns:repeat(' + per + ',' + fw + 'px);gap:22px 20px;margin-bottom:28px">' + frames.map(function (f, i) {
    return '<div><div data-kf="' + i + '" style="width:' + fw + 'px;height:' + nf(fh) + 'px;overflow:hidden;border-radius:12px;position:relative;box-shadow:0 0 0 1px var(--line)"></div><p class="meta" style="margin:10px 0 0;color:#465950">' + Math.round(f * 1000) / 10 + '% · ' + beatAt(f) + '</p></div>';
  }).join('') + '</div>';
  out += '<div style="display:grid;grid-template-columns:repeat(' + Math.min(4, mo.notes.length) + ',1fr);gap:24px">' + mo.notes.map(function (n) {
    return '<div style="border-top:1px solid var(--line-strong);padding-top:12px"><p class="meta" style="margin:0 0 8px;color:var(--terracotta-700)">' + n[0] + '</p><p class="body-sm" style="margin:0;color:var(--forest-950)">' + n[1] + '</p></div>';
  }).join('') + '</div></div></div>';
  el.innerHTML = out;
  mountScene(el.querySelector('[data-main]'), name, { mode: o.mode, p: mo.key });
  frames.forEach(function (f, i) {
    const box = el.querySelector('[data-kf="' + i + '"]'), inner = document.createElement('div');
    inner.style.cssText = 'width:' + sc.w + 'px;transform:scale(' + k + ');transform-origin:0 0;position:absolute;left:0;top:0';
    box.appendChild(inner); mountScene(inner, name, { mode: o.mode, p: f });
  });
}

/* carousels: progress bar, counter, arrows, mouse drag */
function initCarousels(root) {
  $all(root, '[data-rb-carousel]').forEach(function (c) {
    if (c.__rb) return; c.__rb = true;
    const tr = c.querySelector('.rb-carousel-track'), bar = c.querySelector('[data-rb-bar]'), cnt = c.querySelector('[data-rb-count]'), cards = $all(c, '.rb-ecard');
    function upd() {
      const max = tr.scrollWidth - tr.clientWidth, t = max > 0 ? tr.scrollLeft / max : 0, n = cards.length;
      if (bar) bar.style.transform = 'translateX(' + nf(t * (n - 1) * 100) + '%)';
      const i = Math.round(t * (n - 1));
      if (cnt) cnt.textContent = '0' + (i + 1) + ' / 0' + n;
    }
    tr.addEventListener('scroll', upd, { passive: true });
    const step = function (d) { const w = cards[0] ? cards[0].offsetWidth + 24 : 400; tr.scrollBy({ left: d * w, behavior: 'smooth' }); };
    const pv = c.querySelector('[data-rb-prev]'), nx = c.querySelector('[data-rb-next]');
    if (pv) pv.addEventListener('click', function () { step(-1); });
    if (nx) nx.addEventListener('click', function () { step(1); });
    tr.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
    let down = false, sx = 0, sl = 0;
    tr.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = tr.scrollLeft; tr.style.scrollSnapType = 'none'; tr.style.cursor = 'grabbing'; });
    window.addEventListener('pointermove', function (e) { if (down) tr.scrollLeft = sl - (e.clientX - sx); });
    window.addEventListener('pointerup', function () { if (!down) return; down = false; tr.style.scrollSnapType = ''; tr.style.cursor = ''; });
    upd();
  });
}

/* ── event page: /events/<slug>; archive state when it has ended ── */
const EVENT_DETAIL = {
  'freshers-party': {
    schedule: [['6:00 PM', 'Doors open', 'Wristbands at the entrance'], ['6:30 PM', 'Ice-breakers', 'Hosted by the Rubaru seniors'], ['7:30 PM', 'Performances', 'Music and dance from the batch above you'], ['8:30 PM', 'DJ and dinner', 'Until the music stops']],
    faq: [['Do I need to register?', 'Yes. Registration is a short Google Form, so the team can plan food and entry. It takes about a minute.'], ['Can I come alone?', 'Most people do. That is the point: you will not leave alone.'], ['What do I wear?', 'Whatever you are comfortable in. There is no dress code.'], ['Is it free?', 'Check the form for the latest details from the organising team.']],
    contact: [['Event lead', 'Name · +91 00000 00000'], ['Rubaru desk', 'rubaru@iiitkalyani.ac.in']]
  }
};
function EventPage(o) {
  o = o || {};
  const m = o.mode === 'm', e = EVENTS.filter(function (x) { return x.slug === (o.slug || 'freshers-party'); })[0] || EVENTS[0];
  const ended = o.state === 'ended' || o.state === 'memories';
  const status = ended ? 'memories' : (o.state || e.status);
  const det = EVENT_DETAIL[e.slug] || EVENT_DETAIL['freshers-party'];
  const facts = ended ? [['Date', e.date], ['Venue', e.venue], ['Photos', '34'], ['Aftermovie', '2:14']] : [['Date', e.date], ['Time', e.time], ['Venue', e.venue], ['Registration closes', e.deadline]];
  let out = '<div class="rb-evp' + (m ? ' rb-evp--m' : '') + '" data-theme="light">';
  out += '<div class="rb-navwrap' + (m ? ' is-m' : '') + '" style="position:absolute;left:0;right:0;top:0">' + Navbar({ mobile: m, active: 'Events' }) + '</div>';
  out += '<header class="rb-evp-hero"><div><div class="rb-evp-crumb meta"><span>Events</span><span>/</span><span>' + esc(e.title) + '</span></div>' + StatusPill(status) +
    '<h1 class="rb-evp-title ' + (m ? 'display-lg-m' : 'display-lg') + '">' + e.lines.map(esc).join('<br>') + '</h1>' +
    '<p class="body-lg rb-body" style="max-width:520px;margin:0">' + esc(ended ? 'It happened. Here is everything we kept: the photos, the aftermovie and the people in them.' : e.blurb) + '</p>' +
    '<dl class="rb-evp-facts">' + facts.map(function (f) { return '<div><dt class="meta">' + f[0] + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl>' +
    '<div class="rb-ctas">' + (ended ? Button({ label: 'Watch the aftermovie', icon: 'play' }) + Button({ label: 'All photos', variant: 'outline' })
      : Button({ label: 'Register on Google Forms', variant: 'accent', href: e.form || '#' }) + Button({ label: 'Add to calendar', variant: 'outline', icon: 'calendar' })) + '</div></div>' +
    '<div class="rb-evp-art">' + eventArt(e.art, 640, 560, { gy: 0.8 }) + '</div></header>';
  if (ended) {
    out += '<section class="rb-evp-sec"><div><p class="meta rb-eyebrow">01</p><h2 class="heading-lg">Aftermovie</h2></div><div><div style="position:relative;aspect-ratio:16/9;border-radius:var(--radius-card-lg);overflow:hidden;box-shadow:var(--shadow-card)">' + eventArt('party', 960, 540, { gy: 0.84 }) +
      '<span class="rb-media-play" style="width:88px;height:88px;margin:-44px 0 0 -44px">' + icon('play', 30) + '</span></div></div></section>';
    out += '<section class="rb-evp-sec"><div><p class="meta rb-eyebrow">02</p><h2 class="heading-lg">Photos</h2><p class="body-sm rb-body" style="margin-top:12px">Tagged by the media team. Spot yourself.</p></div><div class="rb-evp-strip">' +
      [MEDIA[0], MEDIA[1], MEDIA[4], MEDIA[5]].map(function (it) { return MediaCard({ item: it, rot: 0, style: '--ratio:4/5' }); }).join('') + '</div></section>';
    out += '<section class="rb-evp-sec"><div><p class="meta rb-eyebrow">03</p><h2 class="heading-lg">Highlights</h2></div><ul class="rb-sched">' +
      [['01', 'The ice-breaker that actually worked', 'Seniors vs freshers, nobody kept score'], ['02', 'First performance of the batch', 'The musician, two songs, one broken string'], ['03', 'Dinner queue friendships', 'Several, reportedly']].map(function (h) { return '<li><span class="meta">' + h[0] + '</span><span class="heading-sm">' + h[1] + '</span><span class="body-sm rb-body">' + h[2] + '</span></li>'; }).join('') + '</ul></section>';
  } else {
    out += '<section class="rb-evp-sec"><div><p class="meta rb-eyebrow">01</p><h2 class="heading-lg">About</h2></div><div><p class="body-lg" style="margin:0;max-width:680px">' + esc(e.blurb) + '</p><p class="body rb-body" style="max-width:680px;margin-top:16px">Rubaru runs this night so every fresher walks in knowing at least one senior. Look for the people with mustard lanyards: they are there to introduce you.</p></div></section>';
    out += '<section class="rb-evp-sec"><div><p class="meta rb-eyebrow">02</p><h2 class="heading-lg">Schedule</h2></div><ul class="rb-sched">' + det.schedule.map(function (s) { return '<li><span class="meta">' + s[0] + '</span><span class="heading-sm">' + s[1] + '</span><span class="body-sm rb-body">' + s[2] + '</span></li>'; }).join('') + '</ul></section>';
    out += '<section class="rb-evp-sec"><div><p class="meta rb-eyebrow">03</p><h2 class="heading-lg">FAQ</h2></div><div class="rb-faq">' + det.faq.map(function (f, i) { return '<details' + (i === 0 ? ' open' : '') + '><summary><span class="heading-sm">' + f[0] + '</span>' + icon('plus', 20) + '</summary><p class="body">' + f[1] + '</p></details>'; }).join('') + '</div></section>';
    out += '<section class="rb-evp-sec"><div><p class="meta rb-eyebrow">04</p><h2 class="heading-lg">Last time</h2><p class="body-sm rb-body" style="margin-top:12px">Photos from the previous edition.</p></div><div class="rb-evp-strip">' + [MEDIA[0], MEDIA[2], MEDIA[4], MEDIA[5]].map(function (it) { return MediaCard({ item: it, rot: 0, style: '--ratio:4/5' }); }).join('') + '</div></section>';
    out += '<section class="rb-evp-sec"><div><p class="meta rb-eyebrow">05</p><h2 class="heading-lg">Contact</h2></div><div style="display:grid;grid-template-columns:' + (m ? '1fr' : '1fr 1fr') + ';gap:16px">' + det.contact.map(function (c) { return '<div class="rb-glass" style="padding:20px;border-radius:var(--radius-card)"><p class="meta" style="margin:0 0 8px;color:var(--ink-muted)">' + c[0] + '</p><p class="heading-sm" style="margin:0">' + c[1] + '</p></div>'; }).join('') + '</div></section>';
    out += '<div class="rb-evp-cta rb-glass rb-glass--strong"><div style="display:flex;gap:16px;align-items:center">' + StatusPill(status) + (m ? '' : '<span class="body-sm" style="color:var(--ink-muted)">Closes ' + esc(e.deadline) + '</span>') + '</div>' + Button({ label: m ? 'Register' : 'Register now', variant: 'accent', size: 'sm', href: e.form || '#' }) + '</div><div style="height:32px"></div>';
  }
  out += Footer({ size: m ? 'm' : 'd' }) + '</div>';
  return out;
}

