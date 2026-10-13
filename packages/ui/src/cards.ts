import { esc, eventArt, icon, pixels, selfieArt } from '@rubaru/art';
import { Button, IconButton, StatusPill } from './components';
import { EVENTS, MEDIA } from './data';

export function EventCard(o) {
  o = o || {};
  const e = o.event || EVENTS[0], m = o.size === 'm';
  const ctaVariant = e.status === 'open' || e.status === 'live' || e.status === 'closing' ? 'accent' : e.status === 'soon' ? 'outline' : 'glass';
  const meta = e.status === 'memories' || e.status === 'ended' ? '' :
    '<dl class="rb-ecard-meta">' + [['Date', e.date], ['Time', e.time], ['Venue', e.venue]].filter(function (r) { return r[1]; }).map(function (r) { return '<div><dt class="meta">' + r[0] + '</dt><dd class="body-sm">' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>';
  return '<article class="rb-ecard' + (m ? ' rb-ecard--m' : '') + (o.className ? ' ' + o.className : '') + '" data-status="' + e.status + '"' + (o.attrs || '') + '>' +
    '<div class="rb-ecard-art">' + eventArt(e.art, 520, 640, { live: o.live }) + '</div>' +
    '<svg class="rb-ecard-px" viewBox="0 0 72 72" width="72" height="72" aria-hidden="true">' + pixels(0, 0, 64, 64, { cols: ['mustard-300', 'cream-50', 'mustard-500'], n: 9, sizes: [8, 12, 16], seed: 17 }) + '</svg>' +
    '<div class="rb-ecard-top">' + StatusPill(e.status) + '<span class="rb-ecard-n meta">' + esc(o.index || '01') + '</span></div>' +
    '<div class="rb-ecard-body rb-glass rb-glass--strong" data-theme="light">' +
    '<h3 class="rb-ecard-title ' + (m ? 'display-md-m' : 'display-sm') + '">' + e.lines.map(esc).join('<br>') + '</h3>' + meta +
    '<div class="rb-ecard-cta">' + (e.status === 'ended' ? '<p class="body-sm rb-body" style="margin:0">Thanks for coming. Photos are on the way.</p>' : Button({ label: e.cta || 'Discover', variant: e.status === 'open' || e.status === 'closing' ? 'accent' : e.status === 'soon' ? 'outline' : 'primary', size: 'sm', href: e.href || '/events/' + e.slug + '/'  })) +
    (e.status === 'open' || e.status === 'closing' ? '<span class="meta rb-ecard-deadline">Closes ' + esc(e.deadline) + '</span>' : '') + '</div></div></article>';
}

export function EventCarousel(o) {
  o = o || {};
  const evs = o.events || EVENTS, m = o.size === 'm';
  return '<div class="rb-carousel' + (m ? ' rb-carousel--m' : '') + '" data-rb-carousel>' +
    '<div class="rb-carousel-track" tabindex="0" aria-label="Events">' + evs.map(function (e, i) { return EventCard({ event: e, size: o.size, live: o.live, index: '0' + (i + 1) + ' / 0' + evs.length }); }).join('') + '<div class="rb-carousel-end" aria-hidden="true"></div></div>' +
    '<div class="rb-carousel-ui"><div class="rb-carousel-progress"><span class="meta" data-rb-count>01 / 0' + evs.length + '</span><div class="rb-carousel-bar"><i data-rb-bar style="width:' + (100 / evs.length) + '%"></i></div><span class="meta rb-carousel-hint">Drag</span></div>' +
    '<a class="meta rb-carousel-archive" href="/events/archive/">Archive →</a><div class="rb-carousel-arrows">' + IconButton({ icon: 'arrow-left', label: 'Previous event', attrs: ' data-rb-prev' }) + IconButton({ icon: 'arrow', label: 'Next event', tone: 'solid', attrs: ' data-rb-next' }) + '</div></div></div>';
}

export function MediaCard(o) {
  o = o || {};
  const it = o.item || MEDIA[0];
  const rr = String(it.ratio).split('/'), ah = Math.round(520 * (+rr[1]) / (+rr[0]));
  const art = it.kind === 'selfie' ? selfieArt(400, 400) : eventArt(it.kind, 520, ah, { gy: 0.84 });
  return '<figure class="rb-media' + (it.soon ? ' is-soon' : '') + (o.className ? ' ' + o.className : '') + '" style="--rot:' + (o.rot == null ? it.r : o.rot) + 'deg;--ratio:' + it.ratio + (o.style ? ';' + o.style : '') + '"' + (o.attrs || '') + '>' +
    '<div class="rb-media-img">' + art + (it.video ? '<span class="rb-media-play">' + icon('play', 22) + '</span>' : '') + (it.soon ? '<span class="rb-media-soon meta">Coming soon</span>' : '') + '</div>' +
    '<figcaption><span class="rb-media-title">' + esc(it.title) + '</span><span class="meta">' + esc(it.meta) + '</span></figcaption></figure>';
}

export function MediaWall(o) {
  o = o || {};
  const items = o.items || MEDIA;
  return '<div class="rb-wall' + (o.size === 'm' ? ' rb-wall--m' : '') + '">' + items.map(function (it, i) { return MediaCard({ item: it, className: 'rb-wall-' + (i + 1), attrs: ' data-speed="' + [0.12, -0.08, 0.18, -0.12, 0.08, -0.16][i % 6] + '"' }); }).join('') + '</div>';
}

/** Empty real-media state: a cream window with the approved glass coming-soon label. */
export function MediaStates(o: {label?: string} = {}) {
  return '<figure class="rb-media is-soon" style="--rot:-1deg;--ratio:16/9"><div class="rb-media-img"><span class="rb-media-soon meta">Coming soon</span></div><figcaption><span class="rb-media-title">'+esc(o.label || 'Photos are coming soon.')+'</span></figcaption></figure>';
}


const MOTIFS = {
  rings:
    '<circle cx="100" cy="74" r="22"/><circle cx="100" cy="74" r="40" opacity=".7"/><circle cx="100" cy="74" r="58" opacity=".45"/><circle cx="100" cy="74" r="76" opacity=".25"/>' +
    '<path d="M44 34l3 7 7 3-7 3-3 7-3-7-7-3 7-3zM158 108l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="currentColor" stroke="none" opacity=".8"/>',
  waves:
    '<path d="M24 74c10-26 20-26 30 0s20 26 30 0 20-26 30 0 20 26 30 0 20-26 30 0"/>' +
    '<path d="M24 74c10-14 20-14 30 0s20 14 30 0 20-14 30 0 20 14 30 0 20-14 30 0" opacity=".55"/>' +
    '<path d="M138 30v26M138 30l14 4v22" /><circle cx="134" cy="57" r="4" fill="currentColor" stroke="none"/><circle cx="148" cy="61" r="4" fill="currentColor" stroke="none"/>',
  field:
    '<path d="M44 36h112l22 76H22z"/><path d="M100 36v76" opacity=".7"/><ellipse cx="100" cy="74" rx="22" ry="9" opacity=".7"/>' +
    '<path d="M30 24q30-18 62-4M120 18q26-10 52 6" stroke-dasharray="6 6" opacity=".6"/>',
};
/** Event gallery card: never implies photos exist until approved media is published. */
export function GalleryCard(o) {
  o = o || {};
  const g = o.gallery || {};
  const has = g.count > 0;
  return '<figure class="rb-gallery rb-gallery--' + esc(g.motif || 'rings') + (has ? ' has-media' : '') + (o.className ? ' ' + o.className : '') + '">' +
    '<div class="rb-gallery-art"><svg viewBox="0 0 200 148" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (MOTIFS[g.motif] || MOTIFS.rings) + '</svg>' +
    '<span class="rb-gallery-status meta">' + esc(has ? g.count + (g.count === 1 ? ' photo' : ' photos') : g.status || 'Gallery coming soon') + '</span></div>' +
    '<figcaption><span class="rb-gallery-title">' + esc(g.title || '') + '</span><span class="rb-gallery-copy body-sm">' + esc(has ? 'View the gallery.' : g.copy || '') + '</span></figcaption></figure>';
}
