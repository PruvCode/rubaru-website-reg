import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || 'apps/web/dist');
const config = JSON.parse(fs.readFileSync('config/site.json', 'utf8'));
const privateTerms = [
  'MAITRI',
  'UTSAV',
  '3KdE3whiuAV9pJeb8',
  '2026-10-25',
  '2026-10-21',
  '25 October 2026',
  '21 October 2026',
  '₹489',
  '₹639',
  '₹689',
  '₹839',
];
const retiredTerms = [
  'docs.google.com/spreadsheets/d/',
  'razorpay.me/',
  // Cancelled, renamed or superseded event details (13 Oct 2026 correction).
  'Garba Night',
  // Superseded registration deadline (moved to 21 October 2026).
  '20 October 2026',
  '2026-10-20',
  '23 October 2026',
  '2026-10-23',
  'garba-night',
  'Esports Night',
  'Gaming Night',
  'Main Auditorium',
  '18 Oct',
  '16 Oct',
  '6:00 PM onwards',
  'rubaru@iiitkalyani.ac.in',
  '34 photos',
  '21 photos',
  'forms.gle/your-form-id',
  // This build has no online payment: no gateway SDK, checkout or payment API may ship.
  'razorpay',
  'cashfree',
  'docs.google.com/forms',
  'forms.gle/',
  '/api/webhooks',
  'Pay now',
  '₹449',
  '₹599',
  '₹669',
  '₹799',
  'rubaru.example',
  'your-rubaru-site',
  '[INSERT',
];
const forbidden =
  config.publication.event === 'teaser' ? [...privateTerms, ...retiredTerms] : retiredTerms;
function walk(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}
const files = walk(root);
for (const file of files) {
  if (!/\.(?:html|js|json|xml|txt|css)$/i.test(file)) continue;
  const text = fs.readFileSync(file, 'utf8');
  for (const term of forbidden)
    if (text.toLowerCase().includes(term.toLowerCase()))
      throw new Error('Unapproved public content in ' + path.relative(root, file) + ': ' + term);
  if (/(?:test-image-|Test fixture only)/.test(text)) throw new Error('Fixture media in ' + file);
}
for (const slug of [
  'garba-night',
  'esports',
  ...(config.publication.event === 'teaser' ? ['freshers-party'] : []),
])
  if (fs.existsSync(path.join(root, 'events', slug)))
    throw new Error('Retired or unrevealed event route exists: ' + slug);
if (files.some((f) => /test-(?:image|video)-/.test(path.basename(f))))
  throw new Error('Fixture media asset leaked');
console.log(
  'Publication check passed: ' +
    files.length +
    ' files; private details and retired routes excluded.',
);
