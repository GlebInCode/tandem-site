// Which site URLs have a page in src/pages (build time). Links to planned pages (town pages, material subpages)
// render as plain text until the page exists, so the site never links to a 404 (user 2026-12-04, meeting item M33).
const files = new Set(Object.keys(import.meta.glob('../pages/**/*.astro')));
export const hasPage = (href: string) => {
  const p = href.replace(/^\/|\/$/g, '');
  return files.has(p ? `../pages/${p}/index.astro` : '../pages/index.astro') || files.has(`../pages/${p}.astro`);
};
