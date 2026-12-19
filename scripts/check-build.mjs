// Build checks (project docs/project/workflow.md → Checks; rules in skill tandem-astro). Run after `astro build`: `npm test`.
// dist: one H1, title and description length, unique title / description. src: no typed prices, no bare internal links.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

// `--prod`: the production build (npm run test:prod) must also meet launch-readiness §3.7 (D-189). Without it: the preview build must stay a preview.
const PROD = process.argv.includes('--prod');

const site = new URL('..', import.meta.url).pathname;
const dist = join(site, 'dist');
const problems = [];
const walk = (d, ext) => readdirSync(d).flatMap(n => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p, ext) : p.endsWith(ext) ? [p] : [];
});

// Pages that are not landing pages: 404, the internal gap list, redirect stubs.
const skip = p => /^(404\.html|probely\/|geografiya\/|contacts\/)/.test(relative(dist, p));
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

// Layout of shared blocks (D-168 stage 3). Surfaces alternate by position (global.css «sections»), which only works when every section.s is a direct child of <main>;
// one ink band per page (Steps); at most 3 orange H2 (lead form and reviews already use two); the CTA of the ink band points at a form that exists.
const VOID = new Set(['meta', 'link', 'img', 'br', 'hr', 'input', 'source', 'path', 'circle', 'use', 'rect', 'line', 'polyline', 'polygon', 'stop', 'col', 'wbr']);
const sectionParents = html => {
  const bad = [];
  const stack = [];
  for (const m of html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '').matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g)) {
    const [, close, tag, attrs, self] = m, t = tag.toLowerCase();
    if (close) { while (stack.length && stack.pop() !== t); continue; }
    if (t === 'section' && /class="[^"]*\bs\b/.test(attrs) && stack.includes('main') && stack[stack.length - 1] !== 'main') bad.push(attrs.match(/id="([^"]*)"/)?.[1] ?? attrs.match(/class="([^"]*)"/)?.[1]);
    if (!self && !VOID.has(t)) stack.push(t);
  }
  return bad;
};
for (const f of walk(dist, '.html').filter(p => !skip(p))) {
  const html = readFileSync(f, 'utf8'), page = '/' + relative(dist, f).replace(/index\.html$/, '');
  const nested = sectionParents(html);
  if (nested.length) problems.push(`${page}: section.s not a direct child of main (${nested.join(', ')}): surfaces alternate by position, see global.css «sections»`);
  const inks = (html.match(/<section[^>]*class="[^"]*\b(ink|dark)\b/g) || []).length;
  if (inks > 1) problems.push(`${page}: ${inks} dark sections (one ink band per page: Steps)`);
  const orange = (html.match(/<h2[^>]*><span class="or"/g) || []).length;
  if (orange > 3) problems.push(`${page}: ${orange} orange H2 (at most 3; Section takes opt-in accent, lead form and reviews already use two)`);
  if (/class="cta-row"/.test(html) && !/id="zayavka"/.test(html)) problems.push(`${page}: the ink band CTA links to #zayavka, the page has no lead form`);
  const cards = (html.match(/<a class="card"[^>]*>\s*<img[^>]*>\s*<div><div class="also-top">/g) || []).length;
  const prices = (html.match(/class="also-pr n">(?:<span class="(?:pv|ask)"|[^<\s])/g) || []).length;
  if (cards !== prices) problems.push(`${page}: cross-sell card without a price (${cards} cards, ${prices} prices)`);
}

// Consent (D-181, 152-ФЗ art. 9): no «Нажимая кнопку…» wording; every form with a phone or name field carries an input type=checkbox
// whose label links to the consent text (/soglasie/ or /soglasie-otzyv/), and the consent checkbox is required.
for (const f of walk(dist, '.html')) {
  const html = readFileSync(f, 'utf8'), page = '/' + relative(dist, f).replace(/index\.html$/, '');
  if (/Нажимая кнопку/.test(html)) problems.push(`${page}: «Нажимая кнопку…» — consent must be a separate unticked checkbox (D-181)`);
  for (const m of html.matchAll(/<form\b[\s\S]*?<\/form>/g)) {
    if (!/<input[^>]*name="(phone|name)"/.test(m[0])) continue;
    const box = m[0].match(/<label[^>]*>(?:(?!<\/label>)[\s\S])*?<input[^>]*type="checkbox"[^>]*>(?:(?!<\/label>)[\s\S])*?<\/label>/g) ?? [];
    const consent = box.find(b => /href="[^"]*\/soglasie(?:-otzyv)?\/"/.test(b));
    if (!consent) problems.push(`${page}: form with phone/name has no consent checkbox linking to /soglasie/ (D-181)`);
    else if (!/<input[^>]*\brequired\b[^>]*>/.test(consent) || /<input[^>]*\bchecked\b/.test(consent)) problems.push(`${page}: consent checkbox must be required and unticked`);
  }
}

// Menus: every built page must be reachable from the desktop panels AND the phone menu (data/nav.ts feeds both, D-168 stage 2).
// Left out on purpose: fraction pages and sand subpages, reached from their parent pages; the home page (logo).
// The base path comes from the build itself (logo link = base + '/'), not from env: CI runs this step without BASE_PATH.
const fromParent = /^\/nerudnye-materialy\/(shcheben\/[^/]+\/(5-20|20-40)|pesok\/(karernyj|mytyj))\/$/;
const homeHtml = readFileSync(join(dist, 'index.html'), 'utf8');
const base = (homeHtml.match(/<a class="logo" href="([^"]*)"/)?.[1] ?? '/').replace(/\/$/, '');
// The desktop part starts at the utility row (class="util", «Доставка», «Контакты»), which sits above <header>.
const header = homeHtml.slice(homeHtml.indexOf('class="util"'), homeHtml.indexOf('</header>'));
const [panels, phone] = header.split('class="mnav"');
// Legal texts (consents D-181, policy and thanks page D-189) are reached from checkboxes, the footer and forms only, like the gap list.
const legal = /^\/(soglasie(-otzyv)?|privacy|spasibo)\/$/;
for (const f of walk(dist, '.html').filter(p => !skip(p))) {
  const page = '/' + relative(dist, f).replace(/index\.html$/, '');
  if (page === '/' || fromParent.test(page) || legal.test(page)) continue;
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

// Radii come from one place (global.css :root tokens): every border-radius is var(--r-xs|box|s|m|l|xl) / var(--pill), 0 or a calc() of those. The token definitions are the only raw px.
// SVG rx (drawings, icon sprite) is geometry, not a UI radius, and is not scanned.
const radiusOk = v => v.replace(/var\(--(?:r-xs|r-box|r-s|r-m|r-l|r-xl|pill)\)/g, '').replace(/\b0\b/g, '').replace(/calc\(|\)|!important|[\s+*/-]/g, '') === '';
for (const f of [...walk(join(site, 'src'), '.css'), ...walk(join(site, 'src'), '.astro'), ...walk(join(site, 'src'), '.ts')]) {
  readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    for (const m of line.matchAll(/(?:border(?:-[a-z]+)*-radius|borderRadius)["']?\s*[:=]\s*["'`{]?([^;}"'`]+)/g)) {
      if (!radiusOk(m[1])) problems.push(`${relative(site, f)}:${i + 1}: raw border-radius «${m[1].trim()}» — use var(--r-xs|--r-box|--r-s|--r-m|--r-l|--r-xl|--pill)`);
    }
  });
}

// Font sizes (lesson literal-colour, 3rd time in PR #55): a component or page <style> uses var(--fs-*), never the raw px of a token.
// global.css keeps its legacy literals (≈ 70) until a redesign pass; new shared CSS there follows the same rule by review.
const fsTokens = Object.fromEntries([...readFileSync(join(site, 'src/styles/global.css'), 'utf8').matchAll(/--(fs-[a-z0-9-]+):(\d+)px/g)].map(m => [m[2], m[1]]));
for (const f of walk(join(site, 'src'), '.astro')) {
  readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    for (const m of line.matchAll(/font(?:-size)?:\s*(?:\d{3}\s+)?(\d+)px/g)) {
      if (fsTokens[m[1]]) problems.push(`${relative(site, f)}:${i + 1}: font size ${m[1]}px — use var(--${fsTokens[m[1]]})`);
    }
  });
}

// Typographer (src/middleware.ts → src/data/typo.ts): unit cases, then every built page (404 and probely too): no text node with a short word + plain space or a number + plain space + unit.
import { typoHtml, typoText, SHORT_WORDS, UNITS } from '../src/data/typo.ts';
const NB = '\u00a0';
for (const [from, to] of [
  ['Прайс на нерудные материалы', `Прайс на${NB}нерудные материалы`],
  ['и в доме', `и${NB}в${NB}доме`], ['(у дома)', `(у${NB}дома)`], ['«О нас»', `«О${NB}нас»`],
  ['15 т в рейсе', `15${NB}т в${NB}рейсе`], ['5 метров', '5 метров'], ['от 3 300 ₽/т', `от${NB}3 300${NB}₽/т`], ['цена — тут', `цена${NB}— тут`], ['выход', 'выход'],
]) if (typoText(from) !== to) problems.push(`typo.ts: «${from}» → «${typoText(from)}», expected «${to}»`);
const raw = '<a title="в доме" href="/x">с домом</a><script>var a="в доме"</script><code>в коде</code><title>в доме</title>';
if (typoHtml(raw) !== `<a title="в доме" href="/x">с${NB}домом</a><script>var a="в доме"</script><code>в коде</code><title>в доме</title>`) problems.push('typo.ts: typoHtml touched an attribute, script, code or title, or missed a text node');
if (typoHtml('согласны с <a href="/p/">условиями</a> и <br>дом') !== `согласны с${NB}<a href="/p/">условиями</a> и <br>дом`) problems.push('typo.ts: a short word before an inline tag is not glued (or one before <br> is)');
const hangTag = new RegExp(`(?<=[\\s(«„"\u2014${NB}>])(?:${SHORT_WORDS.join('|')}) <(?:a|b|i|em|strong|span|small|mark|abbr|sup|sub)\\b`, 'iu');
const hangWord = new RegExp(`(?<=^|[\\s(«„"\u2014${NB}])(?:${SHORT_WORDS.join('|')}) \\S`, 'iu');
const hangUnit = new RegExp(`\\d (?:${UNITS.join('|')})(?=$|[\\s.,;:!?)/»"\u2014${NB}])`, 'u');
const hangDash = / \u2014/;
for (const f of walk(dist, '.html')) {
  const html = readFileSync(f, 'utf8'), page = '/' + relative(dist, f).replace(/index\.html$/, '');
  const bare = html.replace(/<!--[\s\S]*?-->|<(script|style|textarea|pre|code|title)\b[\s\S]*?<\/\1\s*>/gi, '');
  let n = 0;
  const t = bare.match(hangTag);
  if (t) problems.push(`${page}: plain space between a short word and an inline tag: «${bare.slice(Math.max(0, t.index - 20), t.index + 30).replace(/\s+/g, ' ')}»`);
  for (const text of bare.split(/<\/?[a-zA-Z][^>"']*(?:(?:"[^"]*"|'[^']*')[^>"']*)*>/)) {
    const m = text.match(hangWord) || text.match(hangUnit) || text.match(hangDash);
    if (m && n++ < 3) problems.push(`${page}: plain space after a short word / inside number + unit / before a dash (typographer off?): «${text.slice(Math.max(0, m.index - 20), m.index + 20).replace(/\s+/g, ' ')}»`);
  }
}

// Build modes (D-189, brief launch-readiness §3.1, §3.7). Production = `npm run build:prod`; everything else is a preview.
const pageOf = f => '/' + relative(dist, f).replace(/index\.html$/, '');
const htmlFiles = walk(dist, '.html');
const read = f => readFileSync(f, 'utf8');
const robots = read(join(dist, 'robots.txt'));
const sitemap = existsSync(join(dist, 'sitemap.xml')) ? read(join(dist, 'sitemap.xml')) : '';
if (PROD) {
  for (const f of htmlFiles) {
    const html = read(f), page = pageOf(f);
    if (/http-equiv="refresh"/.test(html)) continue; // redirect stub written by Astro: no layout
    if (/\bdata-gap\b|class="[^"]*\bgap\b|Уточнить у клиента/.test(html)) problems.push(`${page}: prod build shows a gap mark (.gap / data-gap): PUBLIC_CLIENT=true missing?`);
    if (/mc\.yandex\./.test(html)) problems.push(`${page}: «mc.yandex» in the HTML — Metrika may be loaded only by the script after «Принять» (D-189)`);
    // CSP is script-src 'self': inline scripts (other than JSON-LD data) would be blocked
    for (const m of html.matchAll(/<script\b([^>]*)>/g)) if (!/\bsrc=|type="application\/ld\+json"/.test(m[1])) problems.push(`${page}: inline <script> — the production CSP forbids it (assetsInlineLimit 0 missing?)`);
    if (!/id="cookie-banner"[^>]*data-ym="\d+"/.test(html)) problems.push(`${page}: no cookie banner with data-ym (PUBLIC_YM_ID missing?)`);
    // live forms (PR C): every form posts to the lead server and carries the honeypot; no trial text is left
    for (const m of html.matchAll(/<form\b[\s\S]*?<\/form>/g)) {
      if (!/\bdata-lead\b/.test(m[0].slice(0, m[0].indexOf('>')))) problems.push(`${page}: a <form> without data-lead (not wired to the lead server)`);
      if (!/<input\b(?=[^>]*name="website")(?=[^>]*tabindex="-1")(?=[^>]*autocomplete="off")/.test(m[0])) problems.push(`${page}: a <form> without the honeypot field «website» (tabindex -1, autocomplete off)`);
    }
    if (/Пробная версия/.test(html)) problems.push(`${page}: «Пробная версия» in the production HTML (PUBLIC_API missing?)`);
    if (!/data-cookie-settings/.test(html)) problems.push(`${page}: footer has no «Настройки cookie» button`);
    if (!/href="[^"]*\/privacy\/"[^>]*>Политика конфиденциальности/.test(html)) problems.push(`${page}: footer has no link «Политика конфиденциальности»`);
  }
  if (existsSync(join(dist, 'probely'))) problems.push('/probely/ is in the production build');
  if (/Disallow:\s*\//.test(robots) || !/Allow:\s*\//.test(robots) || !/Sitemap:\s*\S+\/sitemap\.xml/.test(robots)) problems.push('robots.txt: must allow crawling and point to sitemap.xml');
  // sitemap = every indexable built page (canonical, no noindex, not a redirect stub), nothing else
  const indexable = new Set();
  for (const f of htmlFiles) {
    const html = read(f);
    if (/<meta name="robots" content="noindex/.test(html) || /http-equiv="refresh"/.test(html) || /^404\.html$/.test(relative(dist, f))) continue;
    const canon = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
    if (!canon) problems.push(`${pageOf(f)}: indexable page without canonical`); else indexable.add(canon);
  }
  const listed = new Set([...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map(m => m[1]));
  for (const u of indexable) if (!listed.has(u)) problems.push(`sitemap.xml: missing ${u}`);
  for (const u of listed) if (!indexable.has(u)) problems.push(`sitemap.xml: lists ${u}, which is not an indexable page`);
  // launch blockers that are data, not code: warned, not failed (privacy markers from docs, policy §5.2, date)
  const open = new Set();
  for (const f of htmlFiles) for (const m of read(f).matchAll(/⟦[^⟧]*⟧/g)) open.add(`${pageOf(f)} ${m[0]}`);
  if (open.size) console.warn(`⚠ ${open.size} unfilled legal marker(s), fill before launch (src/data/legal.ts):\n  ${[...open].join('\n  ')}`);
} else {
  // a preview stays a preview: no indexing, no Metrika UI, no sitemap promise
  if (!/Disallow:\s*\//.test(robots)) problems.push('robots.txt: a preview build must say «Disallow: /»');
  for (const f of htmlFiles) {
    const html = read(f);
    if (/id="cookie-banner"|data-cookie-settings|mc\.yandex\./.test(html)) problems.push(`${pageOf(f)}: preview build has the cookie banner or Metrika (PUBLIC_YM_ID must be unset)`);
    if (/data-lead\b|name="website"/.test(html)) problems.push(`${pageOf(f)}: preview build has a live form (data-lead / honeypot): PUBLIC_API must be unset, the preview never sends`);
    if (!/<meta name="robots" content="noindex/.test(html) && !/http-equiv="refresh"/.test(html)) problems.push(`${pageOf(f)}: preview build is indexable (PUBLIC_INDEXABLE must be unset)`);
  }
}

if (problems.length) { console.error(problems.join('\n') + `\n✗ ${problems.length} build check problem(s)`); process.exit(1); }
console.log(`✓ build checks: ${seen.title.size} pages`);
