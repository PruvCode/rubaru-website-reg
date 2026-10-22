// Refuses a Worker deploy that could touch the original site or open registration too early.
import fs from 'node:fs';

const production = process.argv.includes('--production');
const text = fs.readFileSync(
  new URL(
    production ? '../apps/worker/wrangler.production.jsonc' : '../apps/worker/wrangler.jsonc',
    import.meta.url,
  ),
  'utf8',
);
const config = JSON.parse(text.replace(/^\s*\/\/.*$/gm, '').replace(/,(\s*[}\]])/g, '$1'));
const maitri = JSON.parse(
  fs.readFileSync(new URL('../config/maitri.json', import.meta.url), 'utf8'),
);
const event = JSON.parse(
  fs.readFileSync(
    new URL('../apps/web/src/content/events/freshers-party.json', import.meta.url),
    'utf8',
  ),
);
const problems = [];
if (config.name !== (production ? 'rubaru-reg-production' : 'rubaru-reg-preview'))
  problems.push('Unexpected release target');
if (
  ['rubaru', 'rubaru-staging', 'rubaru-static'].includes(config.name) ||
  !config.name?.startsWith('rubaru-reg')
)
  problems.push('Worker name must be a new rubaru-reg* name, not ' + config.name);
for (const key of [
  'routes',
  'route',
  'd1_databases',
  'kv_namespaces',
  'r2_buckets',
  'durable_objects',
  'env',
])
  if (config[key])
    problems.push('Unexpected "' + key + '" (no custom domains, environments or storage)');
if (/rubaruiiitkalyani/i.test(text))
  problems.push('The production domain must not appear in this Worker');
const vars = config.vars || {};
if (vars.GOOGLE_JWKS_URL) problems.push('GOOGLE_JWKS_URL is for tests only');
if (vars.SCRIPT_C_SIGNING_SECRET)
  problems.push('The signing secret belongs in wrangler secret, not vars');
if (!['closed', 'staging', 'open'].includes(vars.REGISTRATION_MODE))
  problems.push('REGISTRATION_MODE must be closed, staging or open');
if (vars.REGISTRATION_MODE === 'open' && !maitri.eligibility.confirmed)
  problems.push(
    'REGISTRATION_MODE "open" needs the batch-email rule confirmed (config/maitri.json eligibility.confirmed)',
  );
if (
  vars.REGISTRATION_MODE === 'open' &&
  !Object.values(maitri.years).every(
    (year) =>
      Array.isArray(year.emailSerials) &&
      year.emailSerials.length === 2 &&
      year.emailSerials.every(Number.isInteger) &&
      year.emailSerials[0] >= 0 &&
      year.emailSerials[1] <= 999 &&
      year.emailSerials[0] <= year.emailSerials[1],
  )
)
  problems.push('Public mode requires exact validated email serial ranges for both years');
if (vars.REGISTRATION_MODE === 'staging' && !vars.STAGING_TEST_EMAILS?.trim())
  problems.push('Staging requires an explicit college email allowlist');
const site = event.registration;
if (vars.REGISTRATION_MODE !== 'closed') {
  if (!vars.GOOGLE_CLIENT_ID || !vars.SCRIPT_C_URL)
    problems.push('GOOGLE_CLIENT_ID and SCRIPT_C_URL are required to accept registrations');
  if (site.googleClientId && site.googleClientId !== vars.GOOGLE_CLIENT_ID)
    problems.push('Site googleClientId must equal the Worker GOOGLE_CLIENT_ID');
  if (site.endpoint !== '/api') problems.push('Site registration endpoint must be "/api"');
}
if (
  !fs.existsSync(
    new URL(
      production ? '../apps/web/dist-production/index.html' : '../apps/web/dist/index.html',
      import.meta.url,
    ),
  )
)
  problems.push('Build the site first (pnpm build)');
if (problems.length) {
  console.error('Worker deploy blocked:\n - ' + problems.join('\n - '));
  process.exit(1);
}
console.log('Worker config OK: ' + config.name + ' (' + vars.REGISTRATION_MODE + ')');
