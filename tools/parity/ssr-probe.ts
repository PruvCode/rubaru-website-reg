import { SCENES, STORY } from '@rubaru/stage';
import { homeShell } from '../../packages/stage/src/director/shell';
for (const m of [false, true]) {
  const w = SCENES[STORY[0]](m);
  console.log(m ? 'mobile' : 'desktop', 'html bytes', w.html.length, 'theme', w.theme, Object.keys(w));
}
const s = homeShell({ mode: 'd', first: 0, worlds: STORY.map((n, i) => ({ name: n, theme: 'light', html: i === 0 ? SCENES[n](false).html : null })) });
console.log('shell bytes', s.length);
