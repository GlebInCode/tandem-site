// Static build. BASE_PATH/SITE_URL are set by the GitHub Pages workflow; on the real host both stay default.
import { defineConfig } from 'astro/config';

const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site: process.env.SITE_URL || 'https://tandemstroymsk.ru',
  base,
  // D-143: the geography page became the delivery section. The static build writes a meta-refresh page;
  // the real server adds a 301 (docs/project/timeweb-setup.md).
  // Tilda /contacts → /kontakty/ (D-180), same pattern.
  redirects: { '/geografiya/': `${base}dostavka/`, '/contacts/': `${base}kontakty/` },
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Production only: no inline <script> (every script is a file), so the CSP can say script-src 'self' without 'unsafe-inline' (deploy/Caddyfile.example).
  // Previews keep Astro's default.
  vite: process.env.PUBLIC_INDEXABLE === 'true' ? { build: { assetsInlineLimit: 0 } } : {},
});
