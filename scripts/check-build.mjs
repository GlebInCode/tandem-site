// Build checks (project docs/project/workflow.md → Checks; rules in skill tandem-astro). Run after `astro build`: `npm test`.
// dist: one H1, title and description length, unique title / description. src: no typed prices, no bare internal links.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const site = new URL('..', import.meta.url).pathname;
const dist = join(site, 'dist');
const problems = [];
const walk = (d, ext) => readdirSync(d).flatMap(n => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p, ext) : p.endsWith(ext) ? [p] : [];
});

// Pages that are not landing pages: 404, the internal gap list, redirect stubs.
const skip = p => /^(404\.html|probely\/|geografiya\/)/.test(relative(dist, p));
const seen = { title: new Map(), description: new Map() };
for (const f of walk(dist, '.html').filter(p => !skip(p))) {
  const html = readFileSync(f, 'utf8'), page = '/' + relative(dist, f).replace(/index\.html$/, '');
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) problems.push(`${page}: ${h1} <h1> (need exactly 1)`);
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.trim() ?? '';
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1]?.trim() ?? '';
  if (title.length < 30 || title.length > 100) problems.push(`${page}: title ${title.length} chars (30–100; aim ≤ 70, review-lessons «long-title»): «${title}»`);
  if (desc.length < 70 || desc.length > 200) problems.push(`${page}: description ${desc.length} chars (70–200)`);
  for (const [k, v] of [['title', title], ['description', desc]]) {
    if (seen[k].has(v)) problems.push(`${page}: same ${k} as ${seen[k].get(v)}`);
    else seen[k].set(v, page);
  }
}

// Menus: every built page must be reachable from the desktop panels AND the phone menu (data/nav.ts feeds both, D-168 stage 2).
// Left out on purpose: fraction pages and sand subpages, reached from their parent pages; the home page (logo).
// The base path comes from the build itself (logo link = base + '/'), not from env: CI runs this step without BASE_PATH.
const fromParent = /^\/nerudnye-materialy\/(shcheben\/[^/]+\/(5-20|20-40)|pesok\/(karernyj|mytyj))\/$/;
const homeHtml = readFileSync(join(dist, 'index.html'), 'utf8');
const base = (homeHtml.match(/<a class="logo" href="([^"]*)"/)?.[1] ?? '/').replace(/\/$/, '');
const header = homeHtml.slice(homeHtml.indexOf('<header'), homeHtml.indexOf('</header>'));
const [panels, phone] = header.split('class="mnav"');
for (const f of walk(dist, '.html').filter(p => !skip(p))) {
  const page = '/' + relative(dist, f).replace(/index\.html$/, '');
  if (page === '/' || fromParent.test(page)) continue;
  if (!panels.includes(`href="${base}${page}"`)) problems.push(`${page}: not in the desktop mega panels (add it to src/data/nav.ts)`);
  if (!phone?.includes(`href="${base}${page}"`)) problems.push(`${page}: not in the phone menu (add it to src/data/nav.ts)`);
}

// Source: a ₽ amount typed as digits (not from prices.ts helpers), and internal links without link().
for (const f of walk(join(site, 'src'), '.astro')) {
  const rel = relative(site, f);
  readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    const code = line.replace(/\/\/.*$|<!--.*?-->/g, '');
    if (/(^|[^\w{(.,-])\d{1,3}(?:[  ]\d{3})+\s?₽|(^|[^\w{(.,-])\d{4,}\s?₽/.test(code)) problems.push(`${rel}:${i + 1}: price typed in .astro — import it from prices.ts`);
    if (/href="\/[a-z]/.test(code)) problems.push(`${rel}:${i + 1}: bare internal href — use href={link('/…/')}`);
  });
}

// Source: a no-break-space constant typed as a plain space («30 / м³» breaks across lines; review-lessons «nbsp-plain-space»).
for (const f of [...walk(join(site, 'src'), '.astro'), ...walk(join(site, 'src'), '.ts')]) {
  readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    if (/\bconst nb = ' '/.test(line)) problems.push(`${relative(site, f)}:${i + 1}: nb is a plain space — use '\\u00a0'`);
    // an import with nothing left in its braces after a refactor (review-lessons «dead-code», PR #22)
    if (/^\s*import\s*\{\s*\}\s*from/.test(line)) problems.push(`${relative(site, f)}:${i + 1}: empty import — delete the line`);
  });
}

// Pages and components: the same CSS rule in the <style> of two files → move it to global.css or a shared component (review-lessons «css-duplication»; components added after PR #21).
// Legacy: the sand and crumb pages share a «.split» variant (gap 24, centred, 760 px breakpoint) — one shared class later, then drop this list.
const cssLegacy = new Set(['asfaltnaya-kroshka', 'pesok', 'pesok/karernyj', 'pesok/mytyj'].map(p => `src/pages/nerudnye-materialy/${p}/index.astro`));
const cssSeen = new Map();
for (const f of [...walk(join(site, 'src/pages'), '.astro'), ...walk(join(site, 'src/components'), '.astro')]) {
  const rel = relative(site, f);
  if (cssLegacy.has(rel)) continue;
  const css = [...readFileSync(f, 'utf8').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const rule of new Set(css.match(/[^{}]+\{[^{}]+\}/g) ?? [])) {
    const r = rule.replace(/\s+/g, ' ').trim();
    if (r.length < 40) continue;
    if (cssSeen.has(r) && cssSeen.get(r) !== rel) problems.push(`${rel}: CSS rule repeated from ${cssSeen.get(r)} — move it to global.css or the component: ${r.slice(0, 80)}`);
    else cssSeen.set(r, rel);
  }
}

if (problems.length) { console.error(problems.join('\n') + `\n✗ ${problems.length} build check problem(s)`); process.exit(1); }
console.log(`✓ build checks: ${seen.title.size} pages`);
