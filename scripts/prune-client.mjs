// Client preview (PUBLIC_CLIENT=true): keep only the pages the client has approved; every other page folder
// is removed from dist, so its links open the site 404 «Эта страница ещё в работе». List: CLIENT_PAGES below.
import { readdirSync, rmSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const CLIENT_PAGES = new Set(['vyvoz-snega', 'vyvoz-musora', 'vyvoz-grunta', 'utilizaciya-opasnyh-othodov', 'nerudnye-materialy']); // all built pages (user 2026-12-02); /probely/ stays internal // top-level page folders shown to the client besides the home page
const dist = new URL('../dist/', import.meta.url).pathname;
for (const name of readdirSync(dist)) {
  const p = join(dist, name);
  if (statSync(p).isDirectory() && existsSync(join(p, 'index.html')) && !CLIENT_PAGES.has(name)) {
    rmSync(p, { recursive: true });
    console.log('client build: removed', name);
  }
}
