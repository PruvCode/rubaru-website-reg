import type { APIRoute } from 'astro';
/** Generated so the sitemap line always carries the configured absolute site URL. */
export const GET: APIRoute = ({ site }) =>
  new Response(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /payment/',
      'Disallow: /admin/',
      'Disallow: /events/test-',
      '',
      'Sitemap: ' + new URL('/sitemap-index.xml', site).href,
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
