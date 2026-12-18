// Runs the typographer (src/data/typo.ts) over every HTML page. Astro renders prerendered pages through middleware at build time (docs: Middleware guide).
import { defineMiddleware } from 'astro:middleware';
import { typoHtml } from './data/typo';

export const onRequest = defineMiddleware(async (_context, next) => {
  const res = await next();
  if (!res.headers.get('content-type')?.includes('text/html')) return res;
  const headers = new Headers(res.headers);
  headers.delete('content-length');
  return new Response(typoHtml(await res.text()), { status: res.status, statusText: res.statusText, headers });
});
