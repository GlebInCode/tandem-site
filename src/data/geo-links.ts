// Town links for the map and the town lists (server side only: uses the page glob in pages.ts).
import { hasPage } from './pages';
import { u } from './site';
import { allTowns } from './geo';

// Town page, once it exists. Service blocks pass their own section ('/vyvoz-musora/' → /vyvoz-musora/podolsk/);
// the geography page takes the first built page of any service. Until then a town is plain text (D-109).
const sections = ['/vyvoz-musora/', '/nerudnye-materialy/shcheben/', '/vyvoz-grunta/'];
export const townHref = (slug: string, base?: string) => {
  const p = (base ? [base] : sections).map(s => `${s}${slug}/`).find(hasPage);
  return p ? u(p) : undefined;
};
// name → href for towns that have a page; the map script draws them as filled dots.
export const townLinks = (base?: string) =>
  Object.fromEntries(allTowns.map(t => [t.name, townHref(t.slug, base)]).filter(([, h]) => h)) as Record<string, string>;
