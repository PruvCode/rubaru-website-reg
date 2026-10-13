import type { APIRoute } from 'astro';
export const prerender = true;
// Empty approved-media snapshot; the Worker replaces this response with the reviewed live feed.
export const GET: APIRoute = () =>
  new Response(JSON.stringify({ items: [] }), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
