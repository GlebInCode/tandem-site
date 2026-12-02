// Company contacts and global flags. Placeholders («…») are waiting for the client (docs/project/client-facts.md).
export const company = {
  name: 'ТАНДЕМ',
  phone: '+7 (985) 447-41-00',
  phoneHref: 'tel:+79854474100',
  hours: 'круглосуточно',
  legal: 'ООО …, ИНН …, ОГРН …',
  address: 'Адрес офиса / базы',
};

// Search engines may index the site only on the real host. Every preview build stays noindex.
export const indexable = import.meta.env.PUBLIC_INDEXABLE === 'true';

// Client preview build: only approved pages, gap marks in the old quiet style (npm run build:client).
export const clientPreview = import.meta.env.PUBLIC_CLIENT === 'true';

// Builds a link that works both at the domain root and under the GitHub Pages sub-path.
export const u = (path: string) => (import.meta.env.BASE_URL.replace(/\/$/, '') + path);
