import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';

const astro = path.join(
  path.dirname(createRequire(path.resolve('apps/web/package.json')).resolve('astro/package.json')),
  'bin/astro.mjs',
);
const result = spawnSync(process.execPath, [astro, 'build', '--outDir', './dist-production'], {
  cwd: path.resolve('apps/web'),
  env: { ...process.env, RUBARU_FIXTURES: '', PUBLIC_SITE_URL: 'https://rubaruiiitkalyani.live' },
  stdio: 'inherit',
});
if (result.status !== 0) process.exit(result.status ?? 1);
const check = spawnSync(
  process.execPath,
  ['scripts/check-publication.mjs', 'apps/web/dist-production'],
  { stdio: 'inherit' },
);
process.exit(check.status ?? 1);
