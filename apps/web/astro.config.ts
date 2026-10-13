import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { FIT_SCRIPT } from '../../packages/stage/src/director/shell';
import styleAttributes from './integrations/style-attributes';

// Astro config runs before Vite exposes .env values; load the documented file explicitly.
const envFile = new URL('.env', import.meta.url);
if (existsSync(envFile)) process.loadEnvFile(envFile);
const mediaOrigins = new Set<string>();
for (const folder of ['src/content/media', 'src/content/events']) {
  const dir = new URL(folder + '/', import.meta.url);
  if (existsSync(dir))
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
      const data = JSON.parse(readFileSync(new URL(file, dir), 'utf8'));
      for (const src of [data.url, data.poster, data.archive?.aftermovie?.poster])
        if (typeof src === 'string' && src.startsWith('https://'))
          mediaOrigins.add(new URL(src).origin);
    }
}
export default defineConfig({
  // No placeholder production domain: an unset URL builds a clearly local site, and
  // scripts/check-deploy.mjs refuses to deploy anything that is not the real HTTPS origin.
  site: process.env.PUBLIC_SITE_URL || 'http://127.0.0.1:4321',
  output: 'static',
  cacheDir:
    process.env.RUBARU_FIXTURES === '1'
      ? './node_modules/.astro-fixtures'
      : './node_modules/.astro-production',
  outDir: process.env.RUBARU_FIXTURES === '1' ? './dist-test' : './dist',
  trailingSlash: 'always',
  compressHTML: true,
  build: { inlineStylesheets: 'never' },
  integrations: [
    styleAttributes(),
    preact(),
    sitemap({
      filter: (url) =>
        !url.includes('/register/') &&
        !url.includes('/payment/') &&
        !url.includes('/admin/') &&
        !url.includes('/test-') &&
        !url.endsWith('/403/'),
    }),
  ],
  security: {
    csp: {
      algorithm: 'SHA-256',
      scriptDirective: {
        // Google sign-in for student registration.
        resources: ["'self'", 'https://accounts.google.com/gsi/client'],
        hashes: [
          ('sha256-' +
            createHash('sha256').update(FIT_SCRIPT).digest('base64')) as `sha256-${string}`,
        ],
      },
      styleDirective: {
        resources: ["'self'", "'unsafe-inline'", 'https://accounts.google.com/gsi/style'],
      },
      directives: [
        "default-src 'self'",
        `img-src 'self' data: blob: ${Array.from(mediaOrigins).join(' ')}`,
        "font-src 'self'",
        // Registration endpoint: Apps Script /exec redirects to script.googleusercontent.com.
        `connect-src 'self' https://script.google.com https://script.googleusercontent.com https://accounts.google.com/gsi/${process.env.RUBARU_FIXTURES === '1' ? ' http://127.0.0.1:4331 http://127.0.0.1:4332' : ''}`,
        'frame-src https://accounts.google.com/gsi/ https://www.youtube-nocookie.com',
        "media-src 'self' https:",
        "object-src 'none'",
        "base-uri 'self'",
      ],
    },
  },
  image: { remotePatterns: [{ protocol: 'https' }] },
  markdown: { syntaxHighlight: false },
  vite: {
    resolve: {
      alias: {
        './media-fixtures': fileURLToPath(
          new URL(
            process.env.RUBARU_FIXTURES === '1' || process.argv.includes('dev')
              ? './src/lib/media-fixtures.ts'
              : './src/lib/media-empty.ts',
            import.meta.url,
          ),
        ),
      },
    },
    define: { __RUBARU_FIXTURES__: JSON.stringify(process.env.RUBARU_FIXTURES === '1') },
    build: { sourcemap: false },
  },
});
