import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

const root = path.resolve('apps/web/dist');
function budget(route, limit, island) {
  let html = fs.readFileSync(
    path.join(root, route === '/' ? 'index.html' : route + '/index.html'),
    'utf8',
  );
  if (island) {
    const entry = fs
      .readdirSync(path.join(root, '_astro'))
      .find((f) => f.startsWith(island + '.') && f.endsWith('.js'));
    if (!entry) throw new Error('Missing production island: ' + island);
    html = html.replace(/component-url="[^"]+"/, 'component-url="/_astro/' + entry + '"');
  }
  const label = island ? 'registration island (route withheld before reveal)' : route;
  const seen = new Set();
  const files = [];
  function add(url, from = '/') {
    if (!url.endsWith('.js') || url.startsWith('http')) return;
    const rel = url.startsWith('/') ? url : path.posix.join(path.posix.dirname(from), url);
    if (seen.has(rel)) return;
    seen.add(rel);
    const file = path.join(root, rel);
    if (!fs.existsSync(file)) return;
    files.push(file);
    const text = fs.readFileSync(file, 'utf8');
    for (const match of text.matchAll(/['"]([^'"\s]+\.js)['"]/g)) add(match[1], rel);
  }
  for (const match of html.matchAll(/(?:src|component-url|renderer-url)="([^"]+\.js)"/g))
    add(match[1]);
  let inline = 0;
  for (const match of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g))
    if (!/src=|application\//.test(match[1]) && match[2]) inline += gzipSync(match[2]).length;
  const bytes = files.reduce((sum, file) => sum + gzipSync(fs.readFileSync(file)).length, inline);
  console.log(label + ': ' + (bytes / 1024).toFixed(2) + ' KiB gzip (budget ' + limit + ' KB)');
  if (bytes > limit * 1000) throw new Error('JS budget exceeded: ' + route);
  return { route: label, bytes, limit, files: files.map((f) => path.relative(root, f)) };
}
const report = [
  budget('/', 129),
  ...['events', 'events/freshers-party', 'about', 'history', 'team', 'join', 'events/archive'].map(
    (route) => budget(route, 4),
  ),

  budget('media', 6),
  budget('events/freshers-party/register', 29),
];
fs.mkdirSync('perf-results', { recursive: true });
fs.writeFileSync('perf-results/size.json', JSON.stringify(report, null, 2));

const gallery = report.find((r) => r.route === 'media');
const galleryJs = gallery.files
  .filter((f) => f.endsWith('.js'))
  .reduce((sum, f) => sum + gzipSync(fs.readFileSync(path.join(root, f))).length, 0);
if (galleryJs > 5000) throw new Error('Media dialog + reviewed feed JS exceeds 5 KB');
for (const route of ['media', 'events/freshers-party']) {
  const text = fs.readFileSync(path.join(root, route, 'index.html'), 'utf8');
  if (text.includes('test-image-') || text.includes('Test fixture only'))
    throw new Error('Test media leaked to production: ' + route);
}

if (fs.readdirSync(path.join(root, '_astro')).some((f) => /^test-(?:image|video)-/.test(f)))
  throw new Error('Test media asset leaked to production output');
