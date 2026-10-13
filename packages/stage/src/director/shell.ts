/**
 * The homepage shell: nav, the stage with one placeholder per world, the chapter rail, the
 * live region and the footer. Pure string building, so Astro renders the exact same markup at build time (with
 * the opening world filled in, for a fast LCP), and the stage adopts it instead of replacing it.
 */
import { esc, icon } from '@rubaru/art';
import { Footer, Navbar } from '@rubaru/ui';
import { CHAPTERS, STOPS } from './stops';

/** Design sizes of the two artboards. */
export const ARTBOARD = { d: { w: 1440, h: 900 }, m: { w: 390, h: 844 } } as const;
/** Below this viewport width the mobile artboard is used. */
export const MOBILE_BELOW = 640;
export function mobileArtboard(width: number, height: number): boolean {
  return width < MOBILE_BELOW || (width <= 900 && height > width);
}

export interface ShellWorld {
  name: string;
  theme: string;
  /** The world's markup, or null to build it on the client later. */
  html: string | null;
}

export interface ShellOptions {
  mode: 'd' | 'm';
  worlds: ShellWorld[];
  /** Index of the world that is visible first. */
  first: number;
  /** Viewport height in px, or null to size with CSS (server render). */
  vpH?: number | null;
  motionOff?: boolean;
}

export function homeShell(o: ShellOptions): string {
  const m = o.mode === 'm', A = ARTBOARD[o.mode];
  const h = o.vpH ? o.vpH + 'px' : '100svh';
  const rail = m ? '<div class="rb-progress" aria-hidden="true"><i></i></div>'
    : '<nav class="rb-rail" aria-label="Story chapters" data-theme="light"><p class="rb-rail-n meta"><b>01</b> / ' + (CHAPTERS.length < 10 ? '0' : '') + CHAPTERS.length + '</p><ol>' +
      CHAPTERS.map((c, i) => '<li><button type="button" data-rb-ch="' + i + '" aria-label="Chapter ' + c.n + ': ' + esc(c.label) + '"><i></i></button></li>').join('') +
      '</ol><span class="rb-rail-hint" aria-hidden="true">' + icon('arrow-down', 14) + '</span></nav>';
  let html = '<div class="rb-vp" data-mode="' + o.mode + '" tabindex="-1" style="height:' + h + '"><div class="rb-navwrap' + (m ? ' is-m' : '') + '">' + Navbar({ mobile: m }) + '</div><div class="rb-page">' +
    '<section class="rb-home" id="top-' + o.mode + '" aria-label="The Rubaru story" aria-roledescription="story" style="position:relative;height:' + h + '"><div class="rb-stage" style="height:' + h + '">';
  o.worlds.forEach((w, i) => {
    html += '<div class="rb-world" data-w="' + i + '" id="w-' + o.mode + '-' + w.name + '" data-theme="' + w.theme + '"' + (i === o.first ? '' : ' hidden') +
      ' style="width:' + A.w + 'px;height:' + A.h + 'px;transform-origin:0 0">' + (w.html || '') + '</div>';
  });
  html += '<div class="rb-cut" aria-hidden="true"></div>' + rail + '<p class="rb-sr" aria-live="polite" data-rb-live></p></div></section>' + Footer({ size: o.mode, motionOff: o.motionOff }) + '</div></div>';
  return html;
}

/**
 * Inline (render-blocking, ~400 bytes) script for the <head> of the server-rendered homepage: cover-fits the
 * pre-rendered opening world before the first paint, exactly as the stage's layout() does once it mounts. A deep
 * link to a later stop (`/#events`) hides the opening world instead, so it never flashes before the stage jumps.
 */
export const FIT_SCRIPT = `(function(){var d=document.documentElement;function f(){var w=innerWidth,h=innerHeight,m=w<${MOBILE_BELOW}||(w<=900&&h>w),W=m?${ARTBOARD.m.w}:${ARTBOARD.d.w},H=m?${ARTBOARD.m.h}:${ARTBOARD.d.h},s=m?Math.min(w/W,h/H):Math.max(w/W,h/H);d.style.setProperty('--rb-s',s);d.style.setProperty('--rb-ox',(w-W*s)/2+'px');d.style.setProperty('--rb-oy',(h-H*s)/2+'px')}f();addEventListener('resize',f);var k=location.hash.slice(1);if(k&&k!=='${STOPS[0].id}'&&k!=='top')d.setAttribute('data-rb-deep','')})()`;
