import { spawnSync } from 'node:child_process';
import path from 'node:path';

// dist-test: the site with fixture media and local stand-ins for the Google Forms and counters.
const result = spawnSync(
  process.execPath,
  [path.resolve('apps/web/node_modules/astro/bin/astro.mjs'), 'build'],
  {
    cwd: path.resolve('apps/web'),
    env: { ...process.env, RUBARU_FIXTURES: '1' },
    stdio: 'inherit',
  },
);
process.exit(result.status ?? 1);
