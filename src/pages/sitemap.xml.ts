// sitemap.xml (D-189): every built page except noindex / internal ones and redirect stubs (those are not .astro files).
import type { APIRoute } from 'astro';
import { noindexPages, u } from '../data/site';

const paths = Object.keys(import.meta.glob('/src/pages/**/*.astro'))
  .map(f => f.replace(/^\/src\/pages/, '').replace(/\.astro$/, '').replace(/\/index$/, '') + '/')
  .filter(p => p !== '/404/' && !noindexPages.includes(p))
  .sort();

export const GET: APIRoute = ({ site }) =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map(p => `<url><loc>${new URL(u(p), site).href}</loc></url>`).join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
