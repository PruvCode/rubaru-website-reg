import { SCENES, STORY } from '../../packages/stage/src/story/scenes';
import { Navbar, Footer } from '@rubaru/ui';
for (const m of [false, true]) {
  let tot = 0;
  const rows = STORY.map((n) => { const w = SCENES[n](m); tot += w.html.length; return n + ' ' + Math.round(w.html.length / 1024) + 'KB'; });
  const z = Bun.gzipSync(Buffer.from(STORY.map((n) => SCENES[n](m).html).join(''))).length;
  console.log(m ? 'mobile ' : 'desktop', rows.join(' | '), '| total', Math.round(tot / 1024) + 'KB', 'gzip', Math.round(z / 1024) + 'KB', '| gate gzip', Math.round(Bun.gzipSync(Buffer.from(SCENES.gate(m).html)).length / 1024) + 'KB');
}
console.log('nav', Navbar({}).length, 'footer', Footer({}).length);
