// Company contacts and global flags (docs/project/client-facts.md).
export const company = {
  name: 'ТАНДЕМ',
  phone: '+7 (985) 447-41-00',
  phoneHref: 'tel:+79854474100',
  hours: 'круглосуточно',
  email: 'tandem-stroit@mail.ru',
  // Requisites: shown only on /kontakty/ (owner 2026-12-18: no address, no legal line in the footer). Source: docs/project/client-facts.md → Operator details.
  legalName: 'Индивидуальный предприниматель Мхоян Аветик Генрикович',
  inn: '500321094117',
  ogrnip: '326508100239437',
};

// Search engines may index the site only on the real host. Every preview build stays noindex.
export const indexable = import.meta.env.PUBLIC_INDEXABLE === 'true';

// Client preview build: only approved pages, gap marks in the old quiet style (npm run build:client).
export const clientPreview = import.meta.env.PUBLIC_CLIENT === 'true';

// Builds a link that works both at the domain root and under the GitHub Pages sub-path.
export const u = (path: string) => (import.meta.env.BASE_URL.replace(/\/$/, '') + path);

// Pages that exist in this build, from src/pages ('/x/index.astro' and '/x.astro' → '/x/'). 404 is not a page to link to.
const pages = new Set(Object.keys(import.meta.glob('/src/pages/**/*.astro'))
  .map(f => f.replace(/^\/src\/pages/, '').replace(/\.astro$/, '').replace(/\/index$/, '') + '/')
  .filter(p => p !== '/404/'));
// A link to a site page that is not built yet is switched off (user 2026-12-06, D-109): link() then returns undefined,
// so <a href={link(p)}> renders without href (plain text, not clickable). It comes back by itself once the page exists.
export const live = (path: string) => pages.has(path.split(/[#?]/)[0] || '/');
// A same-page anchor ('#kontakty') stays as it is: u() would put the base path in front and send the visitor to the home page.
export const link = (path: string) => (path.startsWith('#') ? path : !path.startsWith('/') || live(path) ? u(path) : undefined);

// Messenger links as on the live Tilda site (docs/site/tilda-vs-new.md).
export const messengers = [
  { name: 'Telegram', icon: 'tg', href: 'https://t.me/+79150033156' },
  { name: 'MAX', icon: 'max', href: 'https://max.ru/u/f9LHodD0cOK-bfAoAhrQ5gbfmUVuORiv1BLZsmTpSldIjFzBt09FaGCBAZc' },
  { name: 'WhatsApp', icon: 'wa', href: 'https://wa.me/79854474100' },
];

// What the hero button (and the anchor bar button) puts in the order dialog by default: the H1 without the region tail.
export const heroOrder = (h1: string) => h1.replace(/ (в|по) Москв.*$/, '');

// Pages that exist but stay out of the sitemap (noindex or internal). The build check compares sitemap.xml with the built HTML.
export const noindexPages = ['/spasibo/', '/probely/'];

// Yandex Metrika counter id; unset (every preview build) → no Metrika code at all, no cookie banner.
export const ymId = (import.meta.env.PUBLIC_YM_ID as string | undefined) || '';

// The build talks to the lead server (build:prod sets PUBLIC_API=/api). Without it every form keeps the trial message and never sends.
export const apiLive = !!import.meta.env.PUBLIC_API;

// Version of the consent texts a form sends with the lead (docs/site/legal/consents.md). Bump with the texts.
export const consentVersion = 'consents-1.2';

// data-* a live form needs (src/scripts/lead.ts): marker, consent version and the phone for the failure message.
export const leadAttrs = { 'data-lead': '', 'data-cv': consentVersion, 'data-tel': company.phone, 'data-tel-href': company.phoneHref };

// Longest text the lead server accepts per field (server/src/validate.js LIMIT; server/test/limits.test.js keeps the two equal).
// Forms set maxlength from it, so a long text is cut while typing instead of failing the send with «Не получилось отправить».
export const fieldMax = { name: 80, comment: 1000, place: 200, text: 3000 } as const;
