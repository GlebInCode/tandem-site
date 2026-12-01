// Static build. BASE_PATH/SITE_URL are set by the GitHub Pages workflow; on the real host both stay default.
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_URL || 'https://tandemstroymsk.ru',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
