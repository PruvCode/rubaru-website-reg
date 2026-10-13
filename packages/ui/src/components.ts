import { esc, icon } from '@rubaru/art';
import { ASSETS, LINKS } from './data';

export const BRAND_LINE = ['Connect', 'Explore', 'Belong'];

export function Logo(o) {
  o = o || {};
  const s = o.size || 48;
  return '<img class="rb-logo" src="' + (s > 120 ? ASSETS.badge : ASSETS.badgeSm) + '" width="' + s + '" height="' + s + '" alt="Rubaru, IIIT Kalyani">';
}

export function BrandLine(o) {
  o = o || {};
  return '<p class="rb-brandline' + (o.size === 'lg' ? ' rb-brandline--lg' : '') + (o.className ? ' ' + o.className : '') + '">' +
    BRAND_LINE.map(function (w) { return '<span>' + w + '</span>'; }).join('<i aria-hidden="true"></i>') + '</p>';
}

export function Button(o) {
  o = o || {};
  const v = o.variant || 'primary', ic = o.icon === undefined ? (v === 'outline' || v === 'link' ? 'arrow-ne' : 'arrow') : o.icon;
  if (!o.href && (!o.label || o.label === 'Join Rubaru')) o = { ...o, href: LINKS.join };
  if (!o.href && ['Instagram', 'Join the Rubaru community', 'Follow Rubaru on Instagram'].includes(o.label) && LINKS.instagram) o={...o,href:LINKS.instagram};
  const tag = o.href ? 'a' : 'button';
  return '<' + tag + ' class="rb-btn rb-btn--' + v + (o.size === 'sm' ? ' rb-btn--sm' : '') + (o.block ? ' rb-btn--block' : '') + (o.className ? ' ' + o.className : '') + '"' +
    (o.href ? ' href="' + esc(o.href) + '"' + (/^https:\/\//.test(o.href) ? ' target="_blank" rel="noopener noreferrer"' : '') : ' type="button"') + (o.attrs || '') + '>' +
    '<span>' + esc(o.label || 'Join Rubaru') + '</span>' + (ic ? '<span class="rb-btn-ic">' + icon(ic, o.size === 'sm' ? 15 : 18) + '</span>' : '') + '</' + tag + '>';
}

export function IconButton(o) {
  o = o || {};
  return '<button type="button" class="rb-iconbtn' + (o.tone === 'solid' ? ' rb-iconbtn--solid' : '') + (o.className ? ' ' + o.className : '') + '" aria-label="' + esc(o.label || '') + '"' + (o.attrs || '') + '>' + icon(o.icon || 'arrow', 20) + '</button>';
}

export const STATUS = {
  soon: 'Coming soon', next: 'Up next', open: 'Registration open', closing: 'Registration closing', live: 'Happening today', ended: 'Ended', memories: 'View memories'
};

export function StatusPill(o) {
  o = typeof o === 'string' ? { status: o } : (o || {});
  const s = o.status || 'soon';
  return '<span class="rb-pill rb-pill--' + s + '">' + (s === 'open' || s === 'live' || s === 'closing' ? '<i class="rb-pill-dot"></i>' : '') + '<span>' + esc(o.label || STATUS[s]) + '</span>' + (s === 'memories' ? icon('arrow-ne', 13) : '') + '</span>';
}

export function GlassCard(o) {
  o = o || {};
  return '<div class="rb-gcard rb-glass' + (o.strong ? ' rb-glass--strong' : '') + (o.className ? ' ' + o.className : '') + '"' + (o.theme ? ' data-theme="' + o.theme + '"' : '') + (o.attrs || '') + '>' +
    '<div class="rb-gcard-top meta"><span>' + esc(o.index || '01') + '</span><span class="rb-rule"></span><span>' + esc(o.label || 'Connect') + '</span></div>' +
    '<p class="rb-gcard-title heading-md">' + (o.lines || ['Meet people.', 'Ask questions.', 'Find your circle.']).map(esc).join('<br>') + '</p>' +
    (o.foot ? '<div class="rb-gcard-foot">' + o.foot + '</div>' : '') + '</div>';
}

export function Chip(o) {
  o = o || {};
  return '<span class="rb-chip rb-glass' + (o.className ? ' ' + o.className : '') + '"' + (o.attrs || '') + '>' + (o.icon ? icon(o.icon, 14) : '') + '<span class="meta">' + esc(o.label || '') + '</span>' + (o.value ? '<span class="body-sm">' + esc(o.value) + '</span>' : '') + '</span>';
}

export function SectionHeader(o) {
  o = o || {};
  return '<div class="rb-sechead meta' + (o.className ? ' ' + o.className : '') + '"><span class="rb-sechead-n">(' + esc(o.index || '01') + ')</span><span>' + esc(o.label || 'Arrival') + '</span><span class="rb-rule"></span><span>' + esc(o.index || '01') + ' / ' + esc(o.total || '09') + '</span></div>';
}

export function Navbar(o) {
  o = o || {};
  const links = o.links || ['About', 'Events', 'Media', 'Community'];
  return '<nav class="rb-nav rb-glass' + (o.compact ? ' is-compact' : '') + (o.mobile ? ' rb-nav--m' : '') + (o.className ? ' ' + o.className : '') + '" data-theme="light"' + (o.attrs || '') + '>' +
    '<a class="rb-nav-brand" href="#top"><img class="rb-logo" src="' + ASSETS.badgeSm + '" alt="Rubaru, IIIT Kalyani"><span class="rb-nav-word"><b>Rubaru</b><small>IIIT Kalyani</small></span></a>' +
    (o.mobile ? '' : '<div class="rb-nav-links">' + links.map(function (l) { return '<a href="#' + l.toLowerCase() + '"' + (o.active === l ? ' aria-current="page"' : '') + '>' + esc(l) + '</a>'; }).join('') + '</div>') +
    '<div class="rb-nav-end">' + Button({ label: o.mobile ? 'Join' : 'Join Rubaru', size: 'sm', href: LINKS.join }) +
    '<button type="button" class="rb-nav-menu' + (o.mobile ? '' : ' rb-nav-tablet') + '" aria-label="Menu">' + icon(o.open ? 'close' : 'menu', 20) + '</button></div></nav>';
}

export function MobileMenu() {
  return '<div class="rb-mmenu" data-theme="dark"><div class="rb-mmenu-links">' +
    ['About', 'Events', 'Media', 'Community'].map(function (l, i) { return '<a href="#' + l.toLowerCase() + '"><span class="meta">0' + (i + 1) + '</span><span class="display-md-m">' + l.toUpperCase() + '</span></a>'; }).join('') +
    '</div>' + Button({ label: 'Join Rubaru', variant: 'primary', block: true }) + BrandLine({}) + '</div>';
}

export function Footer(o) {
  o = o || {};
  const m = o.size === 'm';
  return '<footer class="rb-footer' + (m ? ' rb-footer--m' : '') + '" data-theme="dark">' +
    '<div class="rb-footer-big">' + BrandLine({ size: 'lg' }) + '</div>' +
    '<div class="rb-footer-grid">' +
    '<div class="rb-footer-brand">' + Logo({ size: m ? 88 : 112 }) + '<p class="body-sm">Rubaru is an unofficial, student-led community of IIIT Kalyani: seniors, events and a lot of first conversations.</p></div>' +
    '<div><p class="meta">Rubaru</p><a href="/about/">About</a><a href="/team/">Meet the team</a><a href="/join/">Join Rubaru</a><a href="#events">Events</a><a href="#media">Media</a><a href="#community">Community</a><button type="button" class="rb-footer-motion" data-rb-motion-toggle aria-pressed="' + (o.motionOff ? 'true' : 'false') + '" hidden>' + (o.motionOff ? 'Motion on' : 'Reduce motion') + '</button></div>' +
    '<div><p class="meta">Events</p><a href="/events/">Upcoming events</a><a href="/events/archive/">Past events</a><a href="/history/">History</a></div>' +
    '<div><p class="meta">Say hello</p>' + (LINKS.instagram ? '<a href="'+esc(LINKS.instagram)+'" target="_blank" rel="noopener noreferrer">Instagram ↗</a>' : '') + (LINKS.email ? '<a href="mailto:'+esc(LINKS.email)+'">Email</a>' : '') + '<a href="/contact/">Contact us</a></div>' +
    '</div><nav class="rb-footer-legal" aria-label="Information and policies"><a href="/events/freshers-party/terms/">Terms &amp; refunds</a><a href="/privacy-policy/">Privacy Policy</a><a href="/disclaimer/">Disclaimer</a><a href="/contact/">Payment support</a></nav>' +
    '<div class="rb-footer-base meta"><span>Rubaru · IIIT Kalyani</span><span>Made by students, for the ones who just arrived</span><span>2026</span></div><p class="rb-footer-credit body-sm">Designed and developed by <a href="https://www.linkedin.com/in/pruthvi-gowda2006/" target="_blank" rel="noopener noreferrer">Pruthvi Gowda ↗</a></p></footer>';
}
