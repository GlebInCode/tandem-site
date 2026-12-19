// Cookie choice + Yandex Metrika loader (D-189). Loaded by CookieBanner.astro only when the banner is in the page.
const KEY = 'cookie-consent';
const VERSION = 1; // bump when the banner text changes meaning: everybody is asked again
type Choice = 'all' | 'necessary';
const banner = document.getElementById('cookie-banner');
const id = banner?.dataset.ym;

const read = (): Choice | null => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    return v && v.version === VERSION && (v.choice === 'all' || v.choice === 'necessary') ? v.choice : null;
  } catch { return null; }
};
const save = (choice: Choice) => {
  try { localStorage.setItem(KEY, JSON.stringify({ choice, version: VERSION, date: new Date().toISOString() })); } catch { /* private mode: the choice lasts until the page closes */ }
};

// Standard Yandex Metrika tag (https://yandex.ru/support/metrica/ru/code/counter-initialize), built from code instead of an inline snippet.
let loaded = false;
const loadMetrika = () => {
  if (loaded || !id) return;
  loaded = true;
  const w = window as any;
  w.ym = w.ym || function (...a: unknown[]) { (w.ym.a = w.ym.a || []).push(a); };
  w.ym.l = Date.now();
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://mc.yandex.ru/metrika/tag.js';
  document.head.appendChild(s);
  w.ym(Number(id), 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
};

// Remove the Metrika cookies and storage keys we can reach from this page (own host and its parent domains).
const dropMetrika = () => {
  const parts = location.hostname.split('.');
  const domains = ['', ...parts.map((_, i) => '.' + parts.slice(i).join('.')).filter(d => d.includes('.', 1))];
  for (const c of document.cookie.split(';')) {
    const name = c.split('=')[0].trim();
    if (!name.startsWith('_ym')) continue;
    for (const d of domains) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? `; domain=${d}` : ''}`;
  }
  for (const st of [localStorage, sessionStorage]) {
    try { Object.keys(st).filter(k => k.startsWith('_ym')).forEach(k => st.removeItem(k)); } catch { /* storage blocked */ }
  }
};

const show = (on: boolean) => { if (banner) banner.hidden = !on; };

const choose = (choice: Choice) => {
  const before = read();
  save(choice);
  show(false);
  document.dispatchEvent(new CustomEvent('cookie-consent', { detail: choice }));
  if (choice === 'all') loadMetrika();
  else if (loaded || before === 'all') { dropMetrika(); location.reload(); } // a running counter cannot be stopped: reload without it
  else dropMetrika();
};

if (banner) {
  const saved = read();
  if (saved === 'all') loadMetrika();
  else if (saved === 'necessary') dropMetrika(); // leftovers written while the counter was still running before the reload
  show(saved === null);
  banner.querySelectorAll<HTMLButtonElement>('[data-cookie]').forEach(b => b.addEventListener('click', () => choose(b.dataset.cookie as Choice)));
  document.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('[data-cookie-settings]')) { show(true); banner.querySelector<HTMLButtonElement>('button')?.focus(); }
  });
}
