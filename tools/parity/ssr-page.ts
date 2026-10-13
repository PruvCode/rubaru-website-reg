// Writes a no-JS page with the server-rendered homepage shell (both modes) for visual checks.
import { SCENES, STORY } from '@rubaru/stage';
import { homeShell, FIT_SCRIPT } from '../../packages/stage/src/director/shell';
import { WORLD_THEME } from '../../packages/stage/src/worlds/lengths';
const out = process.argv[2];
const shell = (mode: 'd' | 'm') => homeShell({ mode, first: 0, worlds: STORY.map((n, i) => ({ name: n, theme: WORLD_THEME[n], html: i === 0 ? SCENES[n](mode === 'm').html : null })) });
const html = `<div id="home" data-rb-home><div data-rb-ssr="d">${shell('d')}</div><div data-rb-ssr="m">${shell('m')}</div></div>`;
await Bun.write(out, JSON.stringify({ html, fit: FIT_SCRIPT }));
