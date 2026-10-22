import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const patterns = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})/,
  /(?:cfsk_ma_(?:prod|test)_[A-Za-z0-9_-]{16,}|rzp_(?:live|test)_[A-Za-z0-9]{12,})/,
  /AIza[0-9A-Za-z_-]{35}/,
  /"type"\s*:\s*"service_account"/,
];
assert(patterns[1].test('ghp_' + 'a'.repeat(36)));
assert(!patterns.some((pattern) => pattern.test('SCRIPT_C_SIGNING_SECRET')));
const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], {
  encoding: 'utf8',
})
  .split('\0')
  .filter(Boolean);
const problems = [];
for (const file of new Set(files)) {
  if (!/\.(?:[cm]?[jt]sx?|gs|jsonc?|ya?ml|toml|md|html|astro|txt|pem|env)$/.test(file)) continue;
  const contents = fs.readFileSync(file, 'utf8');
  patterns.forEach((pattern, i) => {
    if (pattern.test(contents)) problems.push(file + ' (pattern ' + (i + 1) + ')');
  });
}
if (problems.length) {
  console.error('Potential secrets found; values withheld:\n' + problems.join('\n'));
  process.exitCode = 1;
} else
  console.log(
    'Pattern-based secret scan passed (' +
      new Set(files).size +
      ' candidate files; no secret values printed).',
  );
